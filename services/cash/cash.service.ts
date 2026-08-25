import { CashRepository } from "@/repositories/cash/cash.repository";
import { isTauriEnvironment } from "@/db/connection";
import {
  type CashSession,
  type OpenCashSessionInput,
  type CloseCashSessionInput,
  CashSessionStatus,
} from "@/domain/cash/types";
import type { ID, PaginatedResult, Result } from "@/types/common";

const MOCK_SESSIONS: (CashSession & { userName?: string })[] = [
  {
    id: 1,
    userId: 1,
    status: CashSessionStatus.OPEN,
    openingBalance: 150000,
    closingBalance: null,
    expectedBalance: 200000,
    difference: null,
    openedAt: new Date().toISOString(),
    closedAt: null,
    userName: "Administrator",
  },
];

export class CashService {
  private repo: CashRepository;

  constructor() {
    this.repo = new CashRepository();
  }

  async getActiveSession(userId: ID): Promise<(CashSession & { userName?: string }) | null> {
    if (!isTauriEnvironment()) {
      return MOCK_SESSIONS.find((s) => s.userId === userId && s.status === CashSessionStatus.OPEN) ?? null;
    }
    return this.repo.findActiveByCashier(userId);
  }

  async getAllSessions(): Promise<PaginatedResult<CashSession & { userName?: string }>> {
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
      const active = await this.getActiveSession(input.userId);
      if (active) {
        return { success: false, error: "Kasir ini sudah memiliki shift yang sedang aktif." };
      }

      if (input.openingBalance < 0) {
        return { success: false, error: "Modal awal tidak boleh bernilai negatif." };
      }

      if (isTauriEnvironment()) {
        await this.repo.openSession(input);
        const created = await this.repo.findActiveByCashier(input.userId);
        if (!created) return { success: false, error: "Gagal membuka shift kasir." };
        return { success: true, data: created };
      }

      // Mock
      const newSession: CashSession & { userName?: string } = {
        id: MOCK_SESSIONS.length + 1,
        userId: input.userId,
        status: CashSessionStatus.OPEN,
        openingBalance: input.openingBalance,
        closingBalance: null,
        expectedBalance: input.openingBalance,
        difference: null,
        openedAt: new Date().toISOString(),
        closedAt: null,
        userName: "Kasir",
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

  async getSessionLiveTotals(sessionId: ID): Promise<{ totalSales: number; totalExpenses: number; expectedBalance: number }> {
    if (!isTauriEnvironment()) {
      const sess = MOCK_SESSIONS.find((s) => s.id === sessionId);
      if (!sess) return { totalSales: 0, totalExpenses: 0, expectedBalance: 0 };
      return { totalSales: 0, totalExpenses: 0, expectedBalance: sess.expectedBalance ?? sess.openingBalance };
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
        const expected = sess.expectedBalance ?? sess.openingBalance;
        MOCK_SESSIONS[idx] = {
          ...sess,
          status: CashSessionStatus.CLOSED,
          closingBalance: input.closingBalance,
          expectedBalance: expected,
          difference: input.closingBalance - expected,
          closedAt: new Date().toISOString(),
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