import { BaseRepository } from "../base.repository";
import type {
  Product,
  ProductWithCategory,
  CreateProductInput,
  UpdateProductInput,
  ProductFilter,
} from "@/domain/products/types";
import type { ID, PaginatedResult } from "@/types/common";

interface ProductRow {
  id: number;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  category_id: number | null;
  cost_price: number;
  selling_price: number;
  stock: number;
  min_stock: number;
  unit: string;
  image: string | null;
  is_active: number;
  created_at: string;
  updated_at: string;
  // Joined category fields
  category_name?: string | null;
  category_description?: string | null;
  category_created_at?: string | null;
  category_updated_at?: string | null;
}

function mapRowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    sku: row.sku,
    barcode: row.barcode,
    name: row.name,
    description: row.description,
    categoryId: row.category_id,
    costPrice: row.cost_price,
    sellingPrice: row.selling_price,
    stock: row.stock,
    minStock: row.min_stock,
    unit: row.unit,
    image: row.image,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapRowToProductWithCategory(row: ProductRow): ProductWithCategory {
  const product = mapRowToProduct(row);
  return {
    ...product,
    category: row.category_id
      ? {
          id: row.category_id,
          name: row.category_name ?? "",
          description: row.category_description ?? null,
          createdAt: row.category_created_at ?? "",
          updatedAt: row.category_updated_at ?? "",
        }
      : null,
  };
}

export class ProductRepository extends BaseRepository {
  async findById(id: ID): Promise<ProductWithCategory | null> {
    const rows = await this.select<ProductRow>(
      `SELECT p.*, c.name as category_name, c.description as category_description,
              c.created_at as category_created_at, c.updated_at as category_updated_at
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = $1 LIMIT 1;`,
      [id]
    );
    return rows[0] ? mapRowToProductWithCategory(rows[0]) : null;
  }

  async findBySku(sku: string): Promise<Product | null> {
    const rows = await this.select<ProductRow>(
      "SELECT * FROM products WHERE sku = $1 LIMIT 1;",
      [sku]
    );
    return rows[0] ? mapRowToProduct(rows[0]) : null;
  }

  async findByBarcode(barcode: string): Promise<Product | null> {
    const rows = await this.select<ProductRow>(
      "SELECT * FROM products WHERE barcode = $1 LIMIT 1;",
      [barcode]
    );
    return rows[0] ? mapRowToProduct(rows[0]) : null;
  }

  async findFiltered(filter: ProductFilter = {}): Promise<PaginatedResult<ProductWithCategory>> {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 50;
    const offset = (page - 1) * pageSize;

    const conditions: string[] = ["p.is_active = 1"];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (filter.search) {
      conditions.push(`(p.name LIKE $${paramIndex} OR p.sku LIKE $${paramIndex} OR p.barcode LIKE $${paramIndex})`);
      params.push(`%${filter.search}%`);
      paramIndex++;
    }

    if (filter.categoryId) {
      conditions.push(`p.category_id = $${paramIndex}`);
      params.push(filter.categoryId);
      paramIndex++;
    }

    if (filter.lowStockOnly) {
      conditions.push("p.stock <= p.min_stock");
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    // Count total matching
    const countRows = await this.select<{ count: number }>(
      `SELECT COUNT(*) as count FROM products p ${whereClause};`,
      params
    );
    const total = countRows[0]?.count ?? 0;

    // Fetch paginated data
    const query = `
      SELECT p.*, c.name as category_name, c.description as category_description,
             c.created_at as category_created_at, c.updated_at as category_updated_at
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ${whereClause}
      ORDER BY p.name ASC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1};
    `;
    params.push(pageSize, offset);

    const rows = await this.select<ProductRow>(query, params);

    return {
      data: rows.map(mapRowToProductWithCategory),
      total,
      page,
      pageSize,
    };
  }

  async create(input: CreateProductInput): Promise<number> {
    const now = new Date().toISOString();
    const result = await this.execute(
      `INSERT INTO products (sku, barcode, name, description, category_id, cost_price, selling_price, stock, min_stock, unit, image, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 1, $12, $12);`,
      [
        input.sku,
        input.barcode ?? null,
        input.name,
        input.description ?? null,
        input.categoryId ?? null,
        input.costPrice,
        input.sellingPrice,
        input.stock,
        input.minStock,
        input.unit,
        input.image ?? null,
        now,
      ]
    );
    return result.lastInsertId ?? 0;
  }

  async update(id: ID, input: UpdateProductInput): Promise<boolean> {
    const now = new Date().toISOString();
    const result = await this.execute(
      `UPDATE products SET
         sku = COALESCE($1, sku),
         barcode = COALESCE($2, barcode),
         name = COALESCE($3, name),
         description = COALESCE($4, description),
         category_id = COALESCE($5, category_id),
         cost_price = COALESCE($6, cost_price),
         selling_price = COALESCE($7, selling_price),
         min_stock = COALESCE($8, min_stock),
         unit = COALESCE($9, unit),
         image = COALESCE($10, image),
         is_active = COALESCE($11, is_active),
         updated_at = $12
       WHERE id = $13;`,
      [
        input.sku ?? null,
        input.barcode ?? null,
        input.name ?? null,
        input.description ?? null,
        input.categoryId ?? null,
        input.costPrice ?? null,
        input.sellingPrice ?? null,
        input.minStock ?? null,
        input.unit ?? null,
        input.image ?? null,
        input.isActive !== undefined ? (input.isActive ? 1 : 0) : null,
        now,
        id,
      ]
    );
    return result.rowsAffected > 0;
  }

  /**
   * Soft-deletes a product by setting is_active = 0 (BR-009).
   */
  async softDelete(id: ID): Promise<boolean> {
    const now = new Date().toISOString();
    const result = await this.execute(
      "UPDATE products SET is_active = 0, updated_at = $1 WHERE id = $2;",
      [now, id]
    );
    return result.rowsAffected > 0;
  }
}
