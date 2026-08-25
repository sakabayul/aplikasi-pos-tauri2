import { BaseRepository } from "../base.repository";
import {
  type Transaction,
  type TransactionItem,
  type TransactionWithItems,
  type CheckoutInput,
  type TransactionFilter,
  TransactionStatus,
  PaymentMethod,
} from "@/domain/transactions/types";
import { MovementType } from "@/domain/inventory/types";
import type { ID, PaginatedResult } from "@/types/common";

interface TransactionRow {
  id: number;
  invoice_number: string;
  user_id: number;
  customer_id: number | null;
  subtotal: number;
  discount: number;
  tax: number;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  cash_received: number;
  change_returned: number;
  notes: string | null;
  created_at: string;
  // Joined fields
  user_name?: string;
  customer_name?: string | null;
  total_items?: number;
}

interface TransactionItemRow {
  id: number;
  transaction_id: number;
  product_id: number;
  product_name: string;
  product_sku: string;
  quantity: number;
  price_at_sale: number;
  cost_at_sale: number;
  discount: number;
  subtotal: number;
}

function mapRowToTransaction(row: TransactionRow): Transaction & { userName?: string; customerName?: string | null; totalItems?: number } {
  return {
    id: row.id,
    invoiceNumber: row.invoice_number,
    cashSessionId: null,
    cashierId: row.user_id,
    customerId: row.customer_id,
    status: row.payment_status === "completed" ? TransactionStatus.COMPLETED : TransactionStatus.VOIDED,
    subtotal: row.subtotal,
    discountAmount: row.discount,
    total: row.total_amount,
    paymentMethod: row.payment_method as PaymentMethod,
    amountPaid: row.cash_received,
    changeAmount: row.change_returned,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.created_at,
    userName: row.user_name,
    customerName: row.customer_name,
    totalItems: row.total_items,
  };
}

function mapRowToItem(row: TransactionItemRow): TransactionItem {
  return {
    id: row.id,
    transactionId: row.transaction_id,
    productId: row.product_id,
    productName: row.product_name,
    productSku: row.product_sku,
    priceAtSale: row.price_at_sale,
    costAtSale: row.cost_at_sale,
    quantity: row.quantity,
    discountAmount: row.discount,
    subtotal: row.subtotal,
  };
}

export class TransactionRepository extends BaseRepository {
  /**
   * Generates sequential invoice number: INV-YYYYMMDD-XXXX (PRD 7.7)
   */
  async generateInvoiceNumber(): Promise<string> {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const hh = String(today.getHours()).padStart(2, "0");
    const min = String(today.getMinutes()).padStart(2, "0");
    const ss = String(today.getSeconds()).padStart(2, "0");

    const datePrefix = `INV-${yyyy}${mm}${dd}${hh}${min}${ss}`;

    const rows = await this.select<{ invoice_number: string }>(
      `SELECT invoice_number FROM transactions WHERE invoice_number LIKE $1 ORDER BY id DESC LIMIT 1;`,
      [`${datePrefix}-%`]
    );

    let nextSequence = 1;
    if (rows[0]?.invoice_number) {
      const parts = rows[0].invoice_number.split("-");
      const lastSeq = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(lastSeq)) {
        nextSequence = lastSeq + 1;
      }
    }

    return `${datePrefix}-${String(nextSequence).padStart(4, "0")}`;
  }

  /**
   * Executes atomic checkout with stock reduction and movement logging (BR-007, BR-008, BR-010).
   */
  async createTransactionAtomic(input: CheckoutInput): Promise<{ transactionId: ID; invoiceNumber: string }> {
    return this.withTransaction(async (db) => {
      const now = new Date().toISOString();

      // 1. Validate stock for each item
      for (const item of input.items) {
        const prodRows = await db.select<{ id: number; name: string; stock: number }[]>(
          "SELECT id, name, stock FROM products WHERE id = $1;",
          [item.productId]
        );
        const prod = prodRows[0];
        if (!prod) {
          throw new Error(`Produk dengan ID ${item.productId} tidak ditemukan.`);
        }
        if (prod.stock < item.quantity) {
          throw new Error(
            `Stok '${prod.name}' tidak mencukupi. Tersedia: ${prod.stock}, diminta: ${item.quantity}.`
          );
        }
      }

      // 2. Generate unique invoice number
      const invoiceNumber = await this.generateInvoiceNumber();

      // 3. Compute totals
      const subtotal = input.items.reduce((sum, item) => {
        const itemTotal = item.priceAtSale * item.quantity - item.discountAmount;
        return sum + Math.max(0, itemTotal);
      }, 0);
      const totalAmount = Math.max(0, subtotal - input.discountAmount);
      const changeAmount = Math.max(0, input.amountPaid - totalAmount);

      // 4. Insert transactions table
      const txRes = await db.execute(
        `INSERT INTO transactions (
          invoice_number, user_id, customer_id, subtotal, discount, tax, total_amount,
          payment_method, payment_status, cash_received, change_returned, notes, created_at
        ) VALUES ($1, $2, $3, $4, $5, 0, $6, $7, 'completed', $8, $9, $10, $11);`,
        [
          invoiceNumber,
          input.cashierId,
          input.customerId ?? null,
          subtotal,
          input.discountAmount,
          totalAmount,
          input.paymentMethod,
          input.amountPaid,
          changeAmount,
          input.notes ?? null,
          now,
        ]
      );

      const transactionId = txRes.lastInsertId ?? 0;

      // 5. Insert transaction items, deduct stock, and record stock movements
      for (const item of input.items) {
        const itemSubtotal = Math.max(0, item.priceAtSale * item.quantity - item.discountAmount);

        // a. Insert item
        await db.execute(
          `INSERT INTO transaction_items (
            transaction_id, product_id, quantity, price_at_sale, cost_at_sale, discount, subtotal
          ) VALUES ($1, $2, $3, $4, $5, $6, $7);`,
          [
            transactionId,
            item.productId,
            item.quantity,
            item.priceAtSale,
            item.costAtSale,
            item.discountAmount,
            itemSubtotal,
          ]
        );

        // b. Fetch current stock before deduction
        const curStockRows = await db.select<{ stock: number }[]>(
          "SELECT stock FROM products WHERE id = $1;",
          [item.productId]
        );
        const stockBefore = curStockRows[0]?.stock ?? 0;
        const stockAfter = stockBefore - item.quantity;

        // c. Deduct stock
        await db.execute(
          "UPDATE products SET stock = $1, updated_at = $2 WHERE id = $3;",
          [stockAfter, now, item.productId]
        );

        // d. Record stock movement
        await db.execute(
          `INSERT INTO stock_movements (
            product_id, type, quantity, stock_before, stock_after, reference_type, reference_id, note, created_by, created_at
          ) VALUES ($1, $2, $3, $4, $5, 'transaction', $6, $7, $8, $9);`,
          [
            item.productId,
            MovementType.SALE,
            -item.quantity,
            stockBefore,
            stockAfter,
            transactionId,
            `Penjualan kasir ${invoiceNumber}`,
            input.cashierId,
            now,
          ]
        );
      }

      return { transactionId, invoiceNumber };
    });
  }

  /**
   * Queries paginated transactions with optional filters.
   */
  async findFiltered(filter: TransactionFilter = {}): Promise<PaginatedResult<Transaction & { userName?: string; customerName?: string | null; totalItems?: number }>> {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 50;
    const offset = (page - 1) * pageSize;

    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (filter.search) {
      conditions.push(`(t.invoice_number LIKE $${paramIndex} OR u.name LIKE $${paramIndex} OR c.name LIKE $${paramIndex})`);
      params.push(`%${filter.search}%`);
      paramIndex++;
    }

    if (filter.cashierId) {
      conditions.push(`t.user_id = $${paramIndex}`);
      params.push(filter.cashierId);
      paramIndex++;
    }

    if (filter.customerId) {
      conditions.push(`t.customer_id = $${paramIndex}`);
      params.push(filter.customerId);
      paramIndex++;
    }

    if (filter.dateFrom) {
      conditions.push(`t.created_at >= $${paramIndex}`);
      params.push(`${filter.dateFrom}T00:00:00.000Z`);
      paramIndex++;
    }

    if (filter.dateTo) {
      conditions.push(`t.created_at <= $${paramIndex}`);
      params.push(`${filter.dateTo}T23:59:59.999Z`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countRows = await this.select<{ count: number }>(
      `SELECT COUNT(*) as count
       FROM transactions t
       LEFT JOIN users u ON t.user_id = u.id
       LEFT JOIN customers c ON t.customer_id = c.id
       ${whereClause};`,
      params
    );
    const total = countRows[0]?.count ?? 0;

    const query = `
      SELECT t.*, u.name as user_name, c.name as customer_name,
             (SELECT SUM(quantity) FROM transaction_items WHERE transaction_id = t.id) as total_items
      FROM transactions t
      LEFT JOIN users u ON t.user_id = u.id
      LEFT JOIN customers c ON t.customer_id = c.id
      ${whereClause}
      ORDER BY t.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1};
    `;
    params.push(pageSize, offset);

    const rows = await this.select<TransactionRow>(query, params);

    return {
      data: rows.map(mapRowToTransaction),
      total,
      page,
      pageSize,
    };
  }

  /**
   * Fetches full transaction details including line items.
   */
  async findByIdWithItems(id: ID): Promise<TransactionWithItems | null> {
    const txRows = await this.select<TransactionRow>(
      `SELECT t.*, u.name as user_name, c.name as customer_name
       FROM transactions t
       LEFT JOIN users u ON t.user_id = u.id
       LEFT JOIN customers c ON t.customer_id = c.id
       WHERE t.id = $1 LIMIT 1;`,
      [id]
    );

    if (!txRows[0]) return null;

    const itemRows = await this.select<TransactionItemRow>(
      `SELECT ti.*, p.name as product_name, p.sku as product_sku
       FROM transaction_items ti
       LEFT JOIN products p ON ti.product_id = p.id
       WHERE ti.transaction_id = $1;`,
      [id]
    );

    const tx = mapRowToTransaction(txRows[0]);
    return {
      ...tx,
      items: itemRows.map(mapRowToItem),
    };
  }
}
