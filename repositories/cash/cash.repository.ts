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
  opening_balance: number;
  closing_balance: number | null;
  expected_balance: number | null;
  difference: number | null;
  status: string;
  opened_at: string;
  closed_at: string | null;
  user_name?: string;
}

function mapRowToSession(row: CashSessionRow): CashSession & { userName?: string } {
  return {
    id: row.id,
    userId: row.user_id,
    openingBalance: row.opening_balance,
    closingBalance: row.closing_balance,
    expectedBalance: row.expected_balance,
    difference: row.difference,
    status: row.status === "open" ? CashSessionStatus.OPEN : CashSessionStatus.CLOSED,
    openedAt: row.opened_at,
    closedAt: row.closed_at,
    userName: row.user_name,
  };
}

export class CashRepository extends BaseRepository {
  async findActiveByCashier(userId: ID): Promise<(CashSession & { userName?: string }) | null> {
    const rows = await this.select<CashSessionRow>(
      `SELECT cs.id, cs.user_id, cs.opening_balance, cs.closing_balance, cs.expected_balance, 
              cs.difference, cs.status, cs.opened_at, cs.closed_at, u.name as user_name
       FROM cash_sessions cs
       LEFT JOIN users u ON cs.user_id = u.id
       WHERE cs.user_id = $1 AND cs.status = 'open'
       ORDER BY cs.id DESC LIMIT 1;`,
      [userId]
    );
    return rows[0] ? mapRowToSession(rows[0]) : null;
  }

  async findAll(): Promise<PaginatedResult<CashSession & { userName?: string }>> {
    const rows = await this.select<CashSessionRow>(
      `SELECT cs.id, cs.user_id, cs.opening_balance, cs.closing_balance, cs.expected_balance, 
              cs.difference, cs.status, cs.opened_at, cs.closed_at, u.name as user_name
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
        user_id, opening_balance, closing_balance, expected_balance, difference, status, opened_at, closed_at
      ) VALUES ($1, $2, NULL, NULL, NULL, 'open', $3, NULL);`,
      [input.userId, input.openingBalance, now]
    );
    return result.lastInsertId ?? 0;
  }

  async getSessionLiveTotals(sessionId: ID): Promise<{ totalSales: number; totalExpenses: number; expectedBalance: number }> {
    const sessionRows = await this.select<CashSessionRow>(
      "SELECT id, user_id, opening_balance, opened_at FROM cash_sessions WHERE id = $1 LIMIT 1;",
      [sessionId]
    );
    const session = sessionRows[0];
    if (!session) return { totalSales: 0, totalExpenses: 0, expectedBalance: 0 };

    // Kalkulasi total penjualan tunai dari transaksi
    const salesRows = await this.select<{ total: number }>(
      `SELECT COALESCE(SUM(total_amount), 0) as total
       FROM transactions
       WHERE user_id = $1 AND created_at >= $2 AND payment_method = 'cash' AND payment_status = 'completed';`,
      [session.user_id, session.opened_at]
    );
    const totalSales = salesRows[0]?.total ?? 0;

    // Kalkulasi total pengeluaran
    const expRows = await this.select<{ total: number }>(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM expenses
       WHERE created_by = $1 AND created_at >= $2;`,
      [session.user_id, session.opened_at]
    );
    const totalExpenses = expRows[0]?.total ?? 0;

    const expectedBalance = session.opening_balance + totalSales - totalExpenses;

    return { totalSales, totalExpenses, expectedBalance };
  }

  async closeSession(sessionId: ID, input: CloseCashSessionInput): Promise<boolean> {
    const now = new Date().toISOString();
    const { expectedBalance } = await this.getSessionLiveTotals(sessionId);
    const difference = input.closingBalance - expectedBalance;

    const result = await this.execute(
      `UPDATE cash_sessions SET
         closing_balance = $1,
         expected_balance = $2,
         difference = $3,
         status = 'closed',
         closed_at = $4
       WHERE id = $5;`,
      [
        input.closingBalance,
        expectedBalance,
        difference,
        now,
        sessionId,
      ]
    );

    return result.rowsAffected > 0;
  }
}