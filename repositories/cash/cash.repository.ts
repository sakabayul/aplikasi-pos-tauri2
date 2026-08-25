import { BaseRepository } from "../base.repository";
import {
  type CashSession,
  type OpenCashSessionInput,
  type CloseCashSessionInput,
  CashSessionStatus,
} from "@/domain/cash/types";
import type { ID, PaginatedResult } from "@/types/common";

interface CashSessionRow {
  id: number;
  user_id: number;
  opened_at: string;
  closed_at: string | null;
  opening_balance: number;
  closing_balance: number | null;
  cash_sales: number;
  expenses_total: number;
  expected_cash: number | null;
  difference: number | null;
  status: string;
  notes: string | null;
  user_name?: string;
}

function mapRowToSession(row: CashSessionRow): CashSession & { userName?: string; expectedCash?: number | null } {
  return {
    id: row.id,
    cashierId: row.user_id,
    status: row.status === "open" ? CashSessionStatus.OPEN : CashSessionStatus.CLOSED,
    openingBalance: row.opening_balance,
    closingBalance: row.closing_balance,
    totalSales: row.cash_sales,
    totalExpenses: row.expenses_total,
    cashDifference: row.difference,
    notes: row.notes,
    openedAt: row.opened_at,
    closedAt: row.closed_at,
    createdAt: row.opened_at,
    updatedAt: row.closed_at ?? row.opened_at,
    userName: row.user_name,
    expectedCash: row.expected_cash,
  };
}

export class CashRepository extends BaseRepository {
  async findActiveByCashier(cashierId: ID): Promise<(CashSession & { userName?: string; expectedCash?: number | null }) | null> {
    const rows = await this.select<CashSessionRow>(
      `SELECT cs.*, u.name as user_name
       FROM cash_sessions cs
       LEFT JOIN users u ON cs.user_id = u.id
       WHERE cs.user_id = $1 AND cs.status = 'open'
       ORDER BY cs.id DESC LIMIT 1;`,
      [cashierId]
    );
    return rows[0] ? mapRowToSession(rows[0]) : null;
  }

  async findAll(): Promise<PaginatedResult<CashSession & { userName?: string; expectedCash?: number | null }>> {
    const rows = await this.select<CashSessionRow>(
      `SELECT cs.*, u.name as user_name
       FROM cash_sessions cs
       LEFT JOIN users u ON cs.user_id = u.id
       ORDER BY cs.opened_at DESC LIMIT 50;`
    );

    return {
      data: rows.map(mapRowToSession),
      total: rows.length,
      page: 1,
      pageSize: 50,
    };
  }

  async openSession(input: OpenCashSessionInput): Promise<number> {
    const now = new Date().toISOString();
    const result = await this.execute(
      `INSERT INTO cash_sessions (
        user_id, opened_at, opening_balance, cash_sales, expenses_total, status, notes
      ) VALUES ($1, $2, $3, 0, 0, 'open', $4);`,
      [input.cashierId, now, input.openingBalance, input.notes ?? null]
    );
    return result.lastInsertId ?? 0;
  }

  async getSessionLiveTotals(sessionId: ID): Promise<{ totalSales: number; totalExpenses: number; expectedCash: number }> {
    const sessionRows = await this.select<CashSessionRow>(
      "SELECT * FROM cash_sessions WHERE id = $1 LIMIT 1;",
      [sessionId]
    );
    const session = sessionRows[0];
    if (!session) return { totalSales: 0, totalExpenses: 0, expectedCash: 0 };

    // Calculate cash sales from transactions
    const salesRows = await this.select<{ total: number }>(
      `SELECT COALESCE(SUM(total_amount), 0) as total
       FROM transactions
       WHERE user_id = $1 AND created_at >= $2 AND payment_method = 'cash' AND payment_status = 'completed';`,
      [session.user_id, session.opened_at]
    );
    const totalSales = salesRows[0]?.total ?? 0;

    // Calculate expenses
    const expRows = await this.select<{ total: number }>(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM expenses
       WHERE user_id = $1 AND created_at >= $2;`,
      [session.user_id, session.opened_at]
    );
    const totalExpenses = expRows[0]?.total ?? 0;

    const expectedCash = session.opening_balance + totalSales - totalExpenses;

    return { totalSales, totalExpenses, expectedCash };
  }

  async closeSession(sessionId: ID, input: CloseCashSessionInput): Promise<boolean> {
    const now = new Date().toISOString();
    const { totalSales, totalExpenses, expectedCash } = await this.getSessionLiveTotals(sessionId);
    const difference = input.closingBalance - expectedCash;

    const result = await this.execute(
      `UPDATE cash_sessions SET
         closed_at = $1,
         closing_balance = $2,
         cash_sales = $3,
         expenses_total = $4,
         expected_cash = $5,
         difference = $6,
         status = 'closed',
         notes = COALESCE($7, notes)
       WHERE id = $8;`,
      [
        now,
        input.closingBalance,
        totalSales,
        totalExpenses,
        expectedCash,
        difference,
        input.notes ?? null,
        sessionId,
      ]
    );

    return result.rowsAffected > 0;
  }
}
