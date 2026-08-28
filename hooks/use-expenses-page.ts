"use client";

import * as React from "react";
import { toast } from "sonner";
import { expenseService } from "@/services/expenses/expense.service";
import { cashService } from "@/services/cash/cash.service";
import { useAuthStore } from "@/stores/auth.store";
import type { Expense, ExpenseCategory } from "@/domain/expenses/types";
import { type CashSession } from "@/domain/cash/types";

export function useExpensesPage() {
  const session = useAuthStore((state) => state.session);

  const [activeTab, setActiveTab] = React.useState("expenses");
  const [expenses, setExpenses] = React.useState<
    (Expense & { categoryName?: string; userName?: string })[]
  >([]);
  const [categories, setCategories] = React.useState<ExpenseCategory[]>([]);
  const [sessions, setSessions] = React.useState<
    (CashSession & { userName?: string })[]
  >([]);
  const [activeSession, setActiveSession] = React.useState<
    (CashSession & { userName?: string }) | null
  >(null);
  const [liveTotals, setLiveTotals] = React.useState({
    totalSales: 0,
    totalExpenses: 0,
    expectedBalance: 0,
  });
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Dialog states
  const [isExpenseFormOpen, setIsExpenseFormOpen] = React.useState(false);
  const [isOpenShiftOpen, setIsOpenShiftOpen] = React.useState(false);
  const [isCloseShiftOpen, setIsCloseShiftOpen] = React.useState(false);
  const [deletingExpense, setDeletingExpense] = React.useState<Expense | null>(null);

  const loadData = React.useCallback(async () => {
    try {
      const [expRes, sessRes, actSess, catRes] = await Promise.all([
        expenseService.getExpenses({ pageSize: 100 }),
        cashService.getAllSessions(),
        session?.userId ? cashService.getActiveSession(session.userId) : null,
        expenseService.getCategoriesExpense(),
      ]);

      setExpenses(expRes.data);
      setSessions(sessRes.data);
      setActiveSession(actSess);
      setCategories(catRes);

      if (actSess) {
        const live = await cashService.getSessionLiveTotals(actSess.id);
        setLiveTotals(live);
      }
    } catch (err) {
      toast.error("Gagal memuat data kas & biaya");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [session]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleCreateExpense = async (data: {
    categoryId: number;
    categoryName: string;
    description: string;
    amount: number;
  }) => {
    setIsSubmitting(true);
    try {
      const res = await expenseService.createExpense({
        ...data,
        createdBy: session?.userId ?? 1,
      });

      if (!res.success) {
        toast.error(res.error);
        return false;
      }

      toast.success("Pengeluaran berhasil dicatat!");
      await loadData();
      return true;
    } catch (err) {
      toast.error("Terjadi kesalahan.");
      console.error(err);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExpense = async () => {
    if (!deletingExpense) return;
    try {
      const res = await expenseService.deleteExpense(deletingExpense.id);
      if (!res.success) {
        toast.error(res.error ?? "Gagal menghapus pengeluaran.");
        return;
      }
      toast.success("Pengeluaran berhasil dihapus.");
      setDeletingExpense(null);
      await loadData();
    } catch (err) {
      toast.error("Terjadi kesalahan.");
      console.error(err);
    }
  };

  const handleOpenShift = async (openingBalance: number) => {
    setIsSubmitting(true);
    try {
      const res = await cashService.openSession({
        userId: session?.userId ?? 1,
        openingBalance,
      });

      if (!res.success) {
        toast.error(res.error);
        return false;
      }

      toast.success("Shift kasir berhasil dibuka!");
      await loadData();
      return true;
    } catch (err) {
      toast.error("Terjadi kesalahan saat membuka shift.");
      console.error(err);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseShift = async (closingBalance: number) => {
    if (!activeSession) return false;

    setIsSubmitting(true);
    try {
      const res = await cashService.closeSession(activeSession.id, {
        closingBalance,
      });

      if (!res.success) {
        toast.error(res.error);
        return false;
      }

      const diff = closingBalance - liveTotals.expectedBalance;
      const formatRupiah = (val: number) =>
        new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(val);

      if (diff === 0) {
        toast.success("Shift kasir ditutup. Kas fisik SEIMBANG (Pas).");
      } else if (diff > 0) {
        toast.info(`Shift ditutup. Terdapat SURPLUS kas sebesar ${formatRupiah(diff)}.`);
      } else {
        toast.warning(`Shift ditutup. Terdapat SELISIH KURANG sebesar ${formatRupiah(Math.abs(diff))}.`);
      }

      await loadData();
      return true;
    } catch (err) {
      toast.error("Terjadi kesalahan saat menutup shift.");
      console.error(err);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    session,
    activeTab,
    setActiveTab,
    expenses,
    categories,
    sessions,
    activeSession,
    liveTotals,
    isLoading,
    isSubmitting,
    isExpenseFormOpen,
    setIsExpenseFormOpen,
    isOpenShiftOpen,
    setIsOpenShiftOpen,
    isCloseShiftOpen,
    setIsCloseShiftOpen,
    deletingExpense,
    setDeletingExpense,
    handleCreateExpense,
    handleDeleteExpense,
    handleOpenShift,
    handleCloseShift,
  };
}