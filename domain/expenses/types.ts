import type { ID, Money, Timestamp } from "@/types/common";

// ─── Enums ───────────────────────────────────────────────────────────────────

export enum ExpenseCategory {
  OPERATIONAL = "operational",
  PURCHASE = "purchase",
  SALARY = "salary",
  UTILITY = "utility",
  OTHER = "other",
}

// ─── Entities ─────────────────────────────────────────────────────────────────

export interface Expense {
  id: ID;
  cashSessionId: ID | null;
  category: ExpenseCategory;
  description: string;
  /** Amount in Rupiah (integer) */
  amount: Money;
  notes: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface CreateExpenseInput {
  cashSessionId?: ID | null;
  category: ExpenseCategory;
  description: string;
  amount: Money;
  notes?: string | null;
}

// ─── Filter Types ─────────────────────────────────────────────────────────────

export interface ExpenseFilter {
  cashSessionId?: ID;
  category?: ExpenseCategory;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}
