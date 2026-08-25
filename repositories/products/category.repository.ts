import { BaseRepository } from "../base.repository";
import type { Category, CreateCategoryInput, UpdateCategoryInput } from "@/domain/products/types";
import type { ID } from "@/types/common";

interface CategoryRow {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

function mapRowToCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class CategoryRepository extends BaseRepository {
  async findAll(): Promise<Category[]> {
    const rows = await this.select<CategoryRow>(
      "SELECT * FROM categories ORDER BY name ASC;"
    );
    return rows.map(mapRowToCategory);
  }

  async findById(id: ID): Promise<Category | null> {
    const rows = await this.select<CategoryRow>(
      "SELECT * FROM categories WHERE id = $1 LIMIT 1;",
      [id]
    );
    return rows[0] ? mapRowToCategory(rows[0]) : null;
  }

  async create(input: CreateCategoryInput): Promise<number> {
    const now = new Date().toISOString();
    const result = await this.execute(
      "INSERT INTO categories (name, description, created_at, updated_at) VALUES ($1, $2, $3, $3);",
      [input.name, input.description ?? null, now]
    );
    return result.lastInsertId ?? 0;
  }

  async update(id: ID, input: UpdateCategoryInput): Promise<boolean> {
    const now = new Date().toISOString();
    const result = await this.execute(
      "UPDATE categories SET name = COALESCE($1, name), description = COALESCE($2, description), updated_at = $3 WHERE id = $4;",
      [input.name ?? null, input.description ?? null, now, id]
    );
    return result.rowsAffected > 0;
  }

  async delete(id: ID): Promise<boolean> {
    const result = await this.execute(
      "DELETE FROM categories WHERE id = $1;",
      [id]
    );
    return result.rowsAffected > 0;
  }
}
