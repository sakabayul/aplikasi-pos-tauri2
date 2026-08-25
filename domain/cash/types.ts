import type { ID, Money, Timestamp } from "@/types/common";

// ─── Enums ───────────────────────────────────────────────────────────────────

export enum CashSessionStatus {
  OPEN = "open",
  CLOSED = "closed",
}

// ─── Entities ─────────────────────────────────────────────────────────────────

/**
 * Cash session (shift).
 * A session tracks the opening and closing cash balance,
 * total sales, total expenses, and the difference between
 * expected cash (opening + sales - expenses) and actual cash counted.
 */
export interface CashSession {
  id: ID;
  cashierId: ID;
  status: CashSessionStatus;
  /** Opening cash balance (integer, Rupiah) */
  openingBalance: Money;
  /** Closing cash balance as counted by cashier (integer, Rupiah) — null if still open */
  closingBalance: Money | null;
  /** Total sales collected during this session (integer, Rupiah) */
  totalSales: Money;
  /** Total expenses recorded during this session (integer, Rupiah) */
  totalExpenses: Money;
  /**
   * Difference between expected cash and actual closing balance.
   * Positive = surplus, Negative = shortage.
   * null if session is still open.
   */
  cashDifference: Money | null;
  notes: string | null;
  openedAt: Timestamp;
  closedAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface OpenCashSessionInput {
  cashierId: ID;
  openingBalance: Money;
  notes?: string;
}

export interface CloseCashSessionInput {
  closingBalance: Money;
  notes?: string;
}
