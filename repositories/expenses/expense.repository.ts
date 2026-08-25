import { BaseRepository } from "../base.repository";
import {
  type Expense,
  type CreateExpenseInput,
  type ExpenseFilter,
  ExpenseCategory,
} from "@/domain/expenses/types";
import type { ID, PaginatedResult } from "@/types/common";

interface ExpenseRow {
  id: number;
  category_id: number | null;
  cash_session_id: number | null;
  amount: number;
  description: string;
  notes: string | null;
  user_id: number;
  created_at: string;
  category_name?: string;
  user_name?: string;
}

function mapCategoryNameToEnum(name?: string): ExpenseCategory {
  if (!name) return ExpenseCategory.OTHER;
  const lower = name.toLowerCase();
  if (lower.includes("operasional")) return ExpenseCategory.OPERATIONAL;
  if (lower.includes("beli") || lower.includes("purchase")) return ExpenseCategory.PURCHASE;
  if (lower.includes("gaji") || lower.includes("salary")) return ExpenseCategory.SALARY;
  if (lower.includes("listrik") || lower.includes("air") || lower.includes("utility")) return ExpenseCategory.UTILITY;
  return ExpenseCategory.OTHER;
}

function mapRowToExpense(row: ExpenseRow): Expense & { categoryName?: string; userName?: string } {
  return {
    id: row.id,
    cashSessionId: row.cash_session_id,
    category: mapCategoryNameToEnum(row.category_name),
    description: row.description,
    amount: row.amount,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.created_at,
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

    if (filter.cashSessionId) {
      conditions.push(`e.cash_session_id = $${paramIndex}`);
      params.push(filter.cashSessionId);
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
      SELECT e.*, ec.name as category_name, u.name as user_name
      FROM expenses e
      LEFT JOIN expense_categories ec ON e.category_id = ec.id
      LEFT JOIN users u ON e.created_by = u.id
      ${whereClause}
      ORDER BY e.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1};
    `;
    params.push(pageSize, offset);

    const rows = await this.select<ExpenseRow>(query, params);

    return {
      data: rows.map(mapRowToExpense),
      total,
      page,
      pageSize,
    };
  }

  async create(input: CreateExpenseInput & { userId: number; categoryName?: string }): Promise<number> {
    const now = new Date().toISOString();

    // Check or insert category
    let categoryId = 1;
    const catName = input.categoryName || input.category.toUpperCase();
    const catRows = await this.select<{ id: number }>(
      "SELECT id FROM expense_categories WHERE name = $1 LIMIT 1;",
      [catName]
    );

    if (catRows[0]) {
      categoryId = catRows[0].id;
    } else {
      const catRes = await this.execute(
        "INSERT INTO expense_categories (name, created_at) VALUES ($1, $2);",
        [catName, now]
      );
      categoryId = catRes.lastInsertId ?? 1;
    }

    const result = await this.execute(
      `INSERT INTO expenses (category_id, cash_session_id, user_id, amount, description, notes, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7);`,
      [
        categoryId,
        input.cashSessionId ?? null,
        input.userId,
        input.amount,
        input.description,
        input.notes ?? null,
        now,
      ]
    );

    return result.lastInsertId ?? 0;
  }

  async delete(id: ID): Promise<boolean> {
    const result = await this.execute("DELETE FROM expenses WHERE id = $1;", [id]);
    return result.rowsAffected > 0;
  }
}
