"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ReceiptPreviewDialog } from "@/components/pos/receipt-preview-dialog";
import { TransactionKpiCards } from "@/components/transactions/transaction-kpi-cards";
import { TransactionFilters } from "@/components/transactions/transaction-filters";
import { TransactionTable } from "@/components/transactions/transaction-table";
import { TransactionDetailDialog } from "@/components/transactions/transaction-detail-dialog";
import { TransactionReturnDialog } from "@/components/transactions/transaction-return-dialog";

import { useTransactions } from "@/hooks/use-transactions";


export default function TransactionsPage() {
  const {
    transactions,
    isLoading,
    search,
    setSearch,
    dateFilter,
    setDateFilter,
    selectedTxDetail,
    setSelectedTxDetail,
    reprintData,
    isReprintOpen,
    setIsReprintOpen,
    isReturnDialogOpen,
    setIsReturnDialogOpen,
    returnItems,
    returnReason,
    setReturnReason,
    isProcessingReturn,
    kpis,
    totalRefundCalculation,
    handleOpenDetail,
    handleReprintReceipt,
    handleOpenReturnModal,
    handleUpdateReturnQty,
    handleSubmitReturn,
    formatRupiah,
  } = useTransactions();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Histori & Rincian Transaksi"
        description="Telusuri seluruh riwayat transaksi penjualan kasir, invoice, rincian item, dan proses retur/refund."
        breadcrumbs={[{ label: "Transaksi" }]}
      />

      {/* KPI Cards */}
      <TransactionKpiCards
        totalTransactionsCount={kpis.totalTransactionsCount}
        totalGrossRevenue={kpis.totalGrossRevenue}
        totalReturnsAmount={kpis.totalReturnsAmount}
        totalNetRevenue={kpis.totalNetRevenue}
        formatRupiah={formatRupiah}
      />

      {/* Filter & Search Bar */}
      <TransactionFilters
        search={search}
        onSearchChange={setSearch}
        dateFilter={dateFilter}
        onDateFilterChange={setDateFilter}
      />

      {/* Transactions Table */}
      <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
        <TransactionTable
          isLoading={isLoading}
          transactions={transactions}
          onOpenDetail={handleOpenDetail}
          formatRupiah={formatRupiah}
        />
      </div>

      {/* Transaction Detail Dialog */}
      <TransactionDetailDialog
        selectedTxDetail={selectedTxDetail}
        onClose={() => setSelectedTxDetail(null)}
        onReprint={handleReprintReceipt}
        onOpenReturnModal={handleOpenReturnModal}
        formatRupiah={formatRupiah}
      />

      {/* Return / Refund Dialog */}
      <TransactionReturnDialog
        isOpen={isReturnDialogOpen}
        onOpenChange={setIsReturnDialogOpen}
        returnItems={returnItems}
        onUpdateReturnQty={handleUpdateReturnQty}
        returnReason={returnReason}
        onReasonChange={setReturnReason}
        totalRefundCalculation={totalRefundCalculation}
        onSubmit={handleSubmitReturn}
        isProcessingReturn={isProcessingReturn}
        formatRupiah={formatRupiah}
      />

      {/* Reprint Receipt Dialog */}
      <ReceiptPreviewDialog
        open={isReprintOpen}
        onOpenChange={setIsReprintOpen}
        receiptData={reprintData}
      />
    </div>
  );
}