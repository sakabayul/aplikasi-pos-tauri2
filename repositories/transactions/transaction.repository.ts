import { BaseRepository } from "../base.repository";
import { invoke } from "@tauri-apps/api/core";
import {
  type Transaction,
  type TransactionItem,
  type TransactionWithItems,
  type CheckoutInput,
  type TransactionFilter,
  TransactionStatus,
  PaymentMethod,
} from "@/domain/transactions/types";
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
    return invoke<{ transactionId: ID; invoiceNumber: string }>("checkout_transaction", {
      request: input,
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
