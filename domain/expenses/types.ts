import type { ID, Money, Timestamp } from "@/types/common";

// ─── Entities ─────────────────────────────────────────────────────────────────

export interface Expense {
  id: ID;
  categoryId: ID;
  amount: Money;
  description: string;
  createdBy: ID;
  createdAt: Timestamp;
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface CreateExpenseInput {
  categoryId: ID;
  amount: Money;
  description: string;
  createdBy: ID;
}

// ─── Filter Types ─────────────────────────────────────────────────────────────

export interface ExpenseFilter {
  categoryId?: ID;
  createdBy?: ID;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}

export interface ExpenseCategory {
  id: number;
  name: string;
  createdAt: Timestamp;
}