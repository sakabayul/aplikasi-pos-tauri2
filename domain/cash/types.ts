import type { ID, Money, Timestamp } from "@/types/common";

// ─── Enums ───────────────────────────────────────────────────────────────────

export enum CashSessionStatus {
  OPEN = "open",
  CLOSED = "closed",
}

// ─── Entities ─────────────────────────────────────────────────────────────────

/**
 * Cash session (shift) disesuaikan dengan struktur baru tabel cash_sessions.
 */
export interface CashSession {
  id: ID;
  userId: ID;
  openingBalance: Money;
  closingBalance: Money | null;
  expectedBalance: Money | null;
  difference: Money | null;
  status: CashSessionStatus;
  openedAt: Timestamp;
  closedAt: Timestamp | null;
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface OpenCashSessionInput {
  userId: ID;
  openingBalance: Money;
}

export interface CloseCashSessionInput {
  closingBalance: Money;
}