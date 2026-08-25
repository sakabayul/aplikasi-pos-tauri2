import { BaseRepository } from "../base.repository";
import { MovementType } from "@/domain/inventory/types";
import type { ID } from "@/types/common";

export interface CreateReturnItemInput {
  transactionItemId: ID;
  productId: ID;
  productName: string;
  quantity: number;
  refundAmount: number;
}

export interface CreateReturnInput {
  transactionId: ID;
  invoiceNumber: string;
  createdBy: ID;
  reason: string;
  items: CreateReturnItemInput[];
}

export class ReturnRepository extends BaseRepository {
  /**
   * Returns items, restores product stock, and records stock movements atomically.
   */
  async createReturnAtomic(input: CreateReturnInput): Promise<{ returnId: ID; totalRefund: number }> {
    return this.withTransaction(async (db) => {
      const now = new Date().toISOString();

      // 1. Calculate total refund
      const totalRefund = input.items.reduce((sum, item) => sum + item.refundAmount, 0);

      // 2. Insert into returns table
      const retRes = await db.execute(
        `INSERT INTO returns (transaction_id, invoice_number, created_by, total_amount, reason, created_at)
         VALUES ($1, $2, $3, $4, $5, $6);`,
        [input.transactionId, input.invoiceNumber, input.createdBy, totalRefund, input.reason, now]
      );
      const returnId = retRes.lastInsertId ?? 0;

      // 3. Process each return item
      for (const item of input.items) {
        if (item.quantity <= 0) continue;

        // a. Insert return_items
        await db.execute(
          `INSERT INTO return_items (return_id, transaction_item_id, product_id, quantity, refund_amount)
           VALUES ($1, $2, $3, $4, $5);`,
          [returnId, item.transactionItemId, item.productId, item.quantity, item.refundAmount]
        );

        // b. Fetch current stock before restoration
        const curStockRows = await db.select<{ stock: number }[]>(
          "SELECT stock FROM products WHERE id = $1;",
          [item.productId]
        );
        const stockBefore = curStockRows[0]?.stock ?? 0;
        const stockAfter = stockBefore + item.quantity;

        // c. Restore product stock
        await db.execute(
          "UPDATE products SET stock = $1, updated_at = $2 WHERE id = $3;",
          [stockAfter, now, item.productId]
        );

        // d. Record RETURN movement
        await db.execute(
          `INSERT INTO stock_movements (
            product_id, type, quantity, stock_before, stock_after, reference_type, reference_id, note, created_by, created_at
          ) VALUES ($1, $2, $3, $4, $5, 'return', $6, $7, $8, $9);`,
          [
            item.productId,
            MovementType.RETURN,
            item.quantity,
            stockBefore,
            stockAfter,
            returnId,
            `Retur transaksi: ${input.reason}`,
            input.createdBy,
            now,
          ]
        );
      }

      return { returnId, totalRefund };
    });
  }

  async getReturnedQuantityMap(transactionId: ID): Promise<Record<number, number>> {
    const rows = await this.select<{ product_id: number; total_returned: number }>(
      `SELECT ri.product_id, SUM(ri.quantity) as total_returned
       FROM return_items ri
       JOIN returns r ON ri.return_id = r.id
       WHERE r.transaction_id = $1
       GROUP BY ri.product_id;`,
      [transactionId]
    );

    const map: Record<number, number> = {};
    for (const r of rows) {
      map[r.product_id] = Number(r.total_returned);
    }
    return map;
  }
}
