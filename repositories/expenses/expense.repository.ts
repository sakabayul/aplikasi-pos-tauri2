import { BaseRepository } from "../base.repository";
import type { ExpenseCategory, Expense, CreateExpenseInput, ExpenseFilter } from "@/domain/expenses/types";
import type { ID, PaginatedResult } from "@/types/common";

interface ExpenseRow {
  id: number;
  category_id: number;
  amount: number;
  description: string;
  created_by: number;
  created_at: string;
  category_name?: string;
  user_name?: string;
}

function mapRowToExpense(row: ExpenseRow): Expense & { categoryName?: string; userName?: string } {
  return {
    id: row.id,
    categoryId: row.category_id,
    amount: row.amount,
    description: row.description,
    createdBy: row.created_by,
    createdAt: row.created_at,
    categoryName: row.category_name ?? "Lain-lain",
    userName: row.user_name,
  };
}

export class ExpenseRepository extends BaseRepository {
  async findAll(filter: ExpenseFilter = {}): Promise<PaginatedResult<Expense & { categoryName?: string; userName?: string }>> {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 50;
    const offset = (page - 1) * pageSize;

    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (filter.categoryId) {
      conditions.push(`e.category_id = $${paramIndex}`);
      params.push(filter.categoryId);
      paramIndex++;
    }

    if (filter.createdBy) {
      conditions.push(`e.created_by = $${paramIndex}`);
      params.push(filter.createdBy);
      paramIndex++;
    }

    if (filter.dateFrom) {
      conditions.push(`e.created_at >= $${paramIndex}`);
      params.push(`${filter.dateFrom}T00:00:00.000Z`);
      paramIndex++;
    }

    if (filter.dateTo) {
      conditions.push(`e.created_at <= $${paramIndex}`);
      params.push(`${filter.dateTo}T23:59:59.999Z`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countRows = await this.select<{ count: number }>(
      `SELECT COUNT(*) as count FROM expenses e ${whereClause};`,
      params
    );
    const total = countRows[0]?.count ?? 0;

    const query = `
      SELECT e.id, e.category_id, e.amount, e.description, e.created_by, e.created_at,
             ec.name as category_name, u.name as user_name
      FROM expenses e
      LEFT JOIN expense_categories ec ON e.category_id = ec.id
      LEFT JOIN users u ON e.created_by = u.id
      ${whereClause}
      ORDER BY e.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1};
    `;
    params.push(pageSize, offset);

    const rows = await this.select<ExpenseRow>(query, params);

    console.log("Dotoawkokatw:", this.select<ExpenseCategory>(
      `SELECT * FROM expense_categories ORDER BY name ASC;`
    ))
    return {
      data: rows.map(mapRowToExpense),
      total,
      page,
      pageSize,
    };
  }

  async create(input: CreateExpenseInput): Promise<number> {
    const now = new Date().toISOString();

    const result = await this.execute(
      `INSERT INTO expenses (category_id, amount, description, created_by, created_at)
       VALUES ($1, $2, $3, $4, $5);`,
      [
        input.categoryId,
        input.amount,
        input.description,
        input.createdBy,
        now,
      ]
    );

    return result.lastInsertId ?? 0;
  }

  async delete(id: ID): Promise<boolean> {
    const result = await this.execute("DELETE FROM expenses WHERE id = $1;", [id]);
    return result.rowsAffected > 0;
  }

  async findCategoriesExpense(): Promise<ExpenseCategory[]> {
    return this.select<ExpenseCategory>(
      `SELECT * FROM expense_categories ORDER BY id ASC;`
    );
  }
}