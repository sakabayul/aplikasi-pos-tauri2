import { BaseRepository } from "../base.repository";
import type {
  StockMovement,
  StockMovementFilter,
  MovementType,
} from "@/domain/inventory/types";
import type { ID, PaginatedResult } from "@/types/common";

interface StockMovementRow {
  id: number;
  product_id: number;
  product_name?: string;
  product_sku?: string;
  type: string;
  quantity: number;
  stock_before: number;
  stock_after: number;
  reference_type: string | null;
  reference_id: number | null;
  note: string | null;
  created_by: number | null;
  created_by_name?: string | null;
  created_at: string;
}

function mapRowToMovement(row: StockMovementRow): StockMovement {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    productSku: row.product_sku,
    type: row.type as MovementType,
    quantity: row.quantity,
    stockBefore: row.stock_before,
    stockAfter: row.stock_after,
    referenceType: row.reference_type,
    referenceId: row.reference_id,
    note: row.note,
    createdBy: row.created_by,
    createdByName: row.created_by_name,
    createdAt: row.created_at,
  };
}

export class InventoryRepository extends BaseRepository {
  async findMovements(filter: StockMovementFilter = {}): Promise<PaginatedResult<StockMovement>> {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 50;
    const offset = (page - 1) * pageSize;

    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (filter.productId) {
      conditions.push(`m.product_id = $${paramIndex}`);
      params.push(filter.productId);
      paramIndex++;
    }

    if (filter.type) {
      conditions.push(`m.type = $${paramIndex}`);
      params.push(filter.type);
      paramIndex++;
    }

    if (filter.search) {
      conditions.push(`(p.name LIKE $${paramIndex} OR p.sku LIKE $${paramIndex} OR m.note LIKE $${paramIndex})`);
      params.push(`%${filter.search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countRows = await this.select<{ count: number }>(
      `SELECT COUNT(*) as count
       FROM stock_movements m
       LEFT JOIN products p ON m.product_id = p.id
       ${whereClause};`,
      params
    );
    const total = countRows[0]?.count ?? 0;

    const query = `
      SELECT m.*, p.name as product_name, p.sku as product_sku, u.name as created_by_name
      FROM stock_movements m
      LEFT JOIN products p ON m.product_id = p.id
      LEFT JOIN users u ON m.created_by = u.id
      ${whereClause}
      ORDER BY m.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1};
    `;
    params.push(pageSize, offset);

    const rows = await this.select<StockMovementRow>(query, params);

    return {
      data: rows.map(mapRowToMovement),
      total,
      page,
      pageSize,
    };
  }

  /**
   * Atomically records a stock movement and updates the product's stock.
   */
  async recordMovement(data: {
    productId: ID;
    type: MovementType;
    quantity: number;
    stockBefore: number;
    stockAfter: number;
    referenceType?: string | null;
    referenceId?: ID | null;
    note?: string | null;
    createdBy?: ID | null;
  }): Promise<number> {
    const now = new Date().toISOString();

    return this.withTransaction(async (db) => {
      // 1. Update product stock
      await db.execute(
        "UPDATE products SET stock = $1, updated_at = $2 WHERE id = $3;",
        [data.stockAfter, now, data.productId]
      );

      // 2. Insert movement record
      const result = await db.execute(
        `INSERT INTO stock_movements (product_id, type, quantity, stock_before, stock_after, reference_type, reference_id, note, created_by, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);`,
        [
          data.productId,
          data.type,
          data.quantity,
          data.stockBefore,
          data.stockAfter,
          data.referenceType ?? null,
          data.referenceId ?? null,
          data.note ?? null,
          data.createdBy ?? null,
          now,
        ]
      );

      return result.lastInsertId ?? 0;
    });
  }
}
