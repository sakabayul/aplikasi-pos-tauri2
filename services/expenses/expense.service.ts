import { ExpenseRepository } from "@/repositories/expenses/expense.repository";
import { isTauriEnvironment } from "@/db/connection";
import {
  type Expense,
  type CreateExpenseInput,
  type ExpenseFilter,
  ExpenseCategory,
} from "@/domain/expenses/types";
import type { ID, PaginatedResult, Result } from "@/types/common";

const MOCK_EXPENSES: (Expense & { categoryName?: string; userName?: string })[] = [
  {
    id: 1,
    cashSessionId: null,
    category: ExpenseCategory.OPERATIONAL,
    categoryName: "Operasional Toko",
    description: "Beli kantong plastik & struk kertas",
    amount: 35000,
    notes: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    userName: "Administrator",
  },
  {
    id: 2,
    cashSessionId: null,
    category: ExpenseCategory.UTILITY,
    categoryName: "Listrik / Air",
    description: "Token listrik kasir",
    amount: 100000,
    notes: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    userName: "Administrator",
  },
];

export class ExpenseService {
  private repo: ExpenseRepository;

  constructor() {
    this.repo = new ExpenseRepository();
  }

  async getExpenses(filter: ExpenseFilter = {}): Promise<PaginatedResult<Expense & { categoryName?: string; userName?: string }>> {
    if (!isTauriEnvironment()) {
      return {
        data: [...MOCK_EXPENSES],
        total: MOCK_EXPENSES.length,
        page: 1,
        pageSize: 50,
      };
    }
    return this.repo.findAll(filter);
  }

  async createExpense(input: CreateExpenseInput & { userId: number; categoryName?: string }): Promise<Result<Expense>> {
    try {
      if (input.amount <= 0) {
        return { success: false, error: "Nominal pengeluaran harus lebih besar dari 0." };
      }
      if (!input.description || input.description.trim().length === 0) {
        return { success: false, error: "Keterangan pengeluaran wajib diisi." };
      }

      if (isTauriEnvironment()) {
        await this.repo.create(input);
        const list = await this.repo.findAll({ pageSize: 1 });
        const created = list.data[0];
        if (!created) {
          return { success: false, error: "Gagal menyimpan pengeluaran." };
        }
        return { success: true, data: created };
      }

      // Mock
      const newExp: Expense & { categoryName?: string; userName?: string } = {
        id: MOCK_EXPENSES.length + 1,
        cashSessionId: input.cashSessionId ?? null,
        category: input.category,
        categoryName: input.categoryName || input.category.toUpperCase(),
        description: input.description.trim(),
        amount: input.amount,
        notes: input.notes ?? null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userName: "Kasir",
      };
      MOCK_EXPENSES.unshift(newExp);
      return { success: true, data: newExp };
    } catch (err) {
      return {
        success: false,
        error: `Gagal mencatat pengeluaran: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  async deleteExpense(id: ID): Promise<Result<boolean>> {
    try {
      if (isTauriEnvironment()) {
        const ok = await this.repo.delete(id);
        return { success: true, data: ok };
      }
      const idx = MOCK_EXPENSES.findIndex((e) => e.id === id);
      if (idx > -1) MOCK_EXPENSES.splice(idx, 1);
      return { success: true, data: true };
    } catch (err) {
      return {
        success: false,
        error: `Gagal menghapus pengeluaran: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }
}

export const expenseService = new ExpenseService();
