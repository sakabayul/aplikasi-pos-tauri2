import { CashRepository } from "@/repositories/cash/cash.repository";
import { isTauriEnvironment } from "@/db/connection";
import {
  type CashSession,
  type OpenCashSessionInput,
  type CloseCashSessionInput,
  CashSessionStatus,
} from "@/domain/cash/types";
import type { ID, PaginatedResult, Result } from "@/types/common";

const MOCK_SESSIONS: (CashSession & { userName?: string; expectedCash?: number | null })[] = [
  {
    id: 1,
    cashierId: 1,
    status: CashSessionStatus.OPEN,
    openingBalance: 150000,
    closingBalance: null,
    totalSales: 85000,
    totalExpenses: 35000,
    cashDifference: null,
    notes: "Shift Pagi",
    openedAt: new Date().toISOString(),
    closedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    userName: "Administrator",
    expectedCash: 200000,
  },
];

export class CashService {
  private repo: CashRepository;

  constructor() {
    this.repo = new CashRepository();
  }

  async getActiveSession(cashierId: ID): Promise<(CashSession & { userName?: string; expectedCash?: number | null }) | null> {
    if (!isTauriEnvironment()) {
      return MOCK_SESSIONS.find((s) => s.cashierId === cashierId && s.status === CashSessionStatus.OPEN) ?? null;
    }
    return this.repo.findActiveByCashier(cashierId);
  }

  async getAllSessions(): Promise<PaginatedResult<CashSession & { userName?: string; expectedCash?: number | null }>> {
    if (!isTauriEnvironment()) {
      return {
        data: [...MOCK_SESSIONS],
        total: MOCK_SESSIONS.length,
        page: 1,
        pageSize: 50,
      };
    }
    return this.repo.findAll();
  }

  async openSession(input: OpenCashSessionInput): Promise<Result<CashSession>> {
    try {
      const active = await this.getActiveSession(input.cashierId);
      if (active) {
        return { success: false, error: "Kasir ini sudah memiliki shift yang sedang aktif." };
      }

      if (input.openingBalance < 0) {
        return { success: false, error: "Modal awal tidak boleh bernilai negatif." };
      }

      if (isTauriEnvironment()) {
        await this.repo.openSession(input);
        const created = await this.repo.findActiveByCashier(input.cashierId);
        if (!created) return { success: false, error: "Gagal membuka shift kasir." };
        return { success: true, data: created };
      }

      // Mock
      const newSession: CashSession & { userName?: string; expectedCash?: number | null } = {
        id: MOCK_SESSIONS.length + 1,
        cashierId: input.cashierId,
        status: CashSessionStatus.OPEN,
        openingBalance: input.openingBalance,
        closingBalance: null,
        totalSales: 0,
        totalExpenses: 0,
        cashDifference: null,
        notes: input.notes ?? null,
        openedAt: new Date().toISOString(),
        closedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userName: "Kasir",
        expectedCash: input.openingBalance,
      };
      MOCK_SESSIONS.unshift(newSession);
      return { success: true, data: newSession };
    } catch (err) {
      return {
        success: false,
        error: `Gagal membuka shift: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  async getSessionLiveTotals(sessionId: ID): Promise<{ totalSales: number; totalExpenses: number; expectedCash: number }> {
    if (!isTauriEnvironment()) {
      const sess = MOCK_SESSIONS.find((s) => s.id === sessionId);
      if (!sess) return { totalSales: 0, totalExpenses: 0, expectedCash: 0 };
      const exp = sess.openingBalance + sess.totalSales - sess.totalExpenses;
      return { totalSales: sess.totalSales, totalExpenses: sess.totalExpenses, expectedCash: exp };
    }
    return this.repo.getSessionLiveTotals(sessionId);
  }

  async closeSession(sessionId: ID, input: CloseCashSessionInput): Promise<Result<boolean>> {
    try {
      if (input.closingBalance < 0) {
        return { success: false, error: "Uang kas fisik tidak boleh bernilai negatif." };
      }

      if (isTauriEnvironment()) {
        const ok = await this.repo.closeSession(sessionId, input);
        return { success: true, data: ok };
      }

      const idx = MOCK_SESSIONS.findIndex((s) => s.id === sessionId);
      if (idx > -1) {
        const sess = MOCK_SESSIONS[idx];
        const expected = sess.openingBalance + sess.totalSales - sess.totalExpenses;
        MOCK_SESSIONS[idx] = {
          ...sess,
          status: CashSessionStatus.CLOSED,
          closingBalance: input.closingBalance,
          expectedCash: expected,
          cashDifference: input.closingBalance - expected,
          closedAt: new Date().toISOString(),
          notes: input.notes ?? sess.notes,
        };
      }
      return { success: true, data: true };
    } catch (err) {
      return {
        success: false,
        error: `Gagal menutup shift: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }
}

export const cashService = new CashService();
