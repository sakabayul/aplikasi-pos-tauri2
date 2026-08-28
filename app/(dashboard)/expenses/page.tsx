"use client";

import { Wallet, Plus, ArrowDownLeft, Lock, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/layout/page-header";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { formatRupiah } from "@/lib/utils";

import { useExpensesPage } from "@/hooks/use-expenses-page";
import { ActiveShiftBanner } from "@/components/expenses/active-shift-banner";
import { ExpensesTable } from "@/components/expenses/expenses-table";
import { SessionsTable } from "@/components/expenses/sessions-table";
import { ExpenseDialog } from "@/components/expenses/expense-dialog";
import { OpenShiftDialog } from "@/components/expenses/open-shift-dialog";
import { CloseShiftDialog } from "@/components/expenses/close-shift-dialog";


export default function ExpensesPage() {
  const {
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
  } = useExpensesPage();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengeluaran & Shift Kasir"
        description="Kelola shift kasir harian, rekonsiliasi kas riil, dan pencatatan pengeluaran operasional toko."
        breadcrumbs={[{ label: "Kas & Biaya" }]}
        actions={
          <div className="flex items-center gap-2">
            {!activeSession ? (
              <Button
                onClick={() => setIsOpenShiftOpen(true)}
                className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-bold"
              >
                <Unlock className="h-4 w-4" />
                <span>Buka Shift Kasir</span>
              </Button>
            ) : (
              <Button
                variant="destructive"
                onClick={() => setIsCloseShiftOpen(true)}
                className="gap-2 font-bold"
              >
                <Lock className="h-4 w-4" />
                <span>Tutup Shift Kasir</span>
              </Button>
            )}

            <Button
              onClick={() => setIsExpenseFormOpen(true)}
              variant="outline"
              className="gap-2 font-bold"
            >
              <Plus className="h-4 w-4" />
              <span>Catat Pengeluaran</span>
            </Button>
          </div>
        }
      />

      {/* Active Shift Banner / Overview */}
      <ActiveShiftBanner
        activeSession={activeSession}
        sessionName={session?.name}
        liveTotals={liveTotals}
        onOpenShiftClick={() => setIsOpenShiftOpen(true)}
        formatRupiah={formatRupiah}
      />

      {/* Tabs Layout */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-2 w-85">
          <TabsTrigger value="expenses" className="gap-2">
            <ArrowDownLeft className="h-4 w-4" />
            <span>Pengeluaran Toko</span>
          </TabsTrigger>
          <TabsTrigger value="sessions" className="gap-2">
            <Wallet className="h-4 w-4" />
            <span>Riwayat Shift Kas</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="expenses" className="space-y-4">
          <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
            <ExpensesTable
              isLoading={isLoading}
              expenses={expenses}
              onAddExpenseClick={() => setIsExpenseFormOpen(true)}
              onDeleteExpense={setDeletingExpense}
              formatRupiah={formatRupiah}
            />
          </div>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-4">
          <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
            <SessionsTable
              isLoading={isLoading}
              sessions={sessions}
              formatRupiah={formatRupiah}
            />
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <ExpenseDialog
        open={isExpenseFormOpen}
        onOpenChange={setIsExpenseFormOpen}
        categories={categories}
        isSubmitting={isSubmitting}
        onSubmit={handleCreateExpense}
      />

      <OpenShiftDialog
        open={isOpenShiftOpen}
        onOpenChange={setIsOpenShiftOpen}
        isSubmitting={isSubmitting}
        onSubmit={handleOpenShift}
      />

      <CloseShiftDialog
        open={isCloseShiftOpen}
        onOpenChange={setIsCloseShiftOpen}
        activeSession={activeSession}
        liveTotals={liveTotals}
        isSubmitting={isSubmitting}
        onSubmit={handleCloseShift}
        formatRupiah={formatRupiah}
      />

      {/* Delete Expense Confirm Dialog */}
      <ConfirmDialog
        open={deletingExpense !== null}
        onOpenChange={(open) => !open && setDeletingExpense(null)}
        title="Hapus Catatan Pengeluaran"
        description={`Apakah Anda yakin ingin menghapus catatan pengeluaran '${deletingExpense?.description}' sebesar ${formatRupiah(deletingExpense?.amount ?? 0)}?`}
        confirmLabel="Hapus Pengeluaran"
        variant="destructive"
        onConfirm={handleDeleteExpense}
      />
    </div>
  );
}