import * as React from "react";
import { toast } from "sonner";
import { transactionService } from "@/services/transactions/transaction.service";
import { printingService } from "@/services/printing/printing.service";
import { returnService } from "@/services/transactions/return.service";
import { useAuthStore } from "@/stores/auth.store";

import type { TransactionWithItems } from "@/domain/transactions/types";
import type { ReceiptData } from "@/services/printing/receipt.types";
import type { TransactionListItem } from "@/components/transactions/transaction-table";
import type { ReturnItemState } from "@/components/transactions/transaction-return-dialog";

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function calculateDateFrom(filter: string): string | undefined {
  const now = new Date();
  if (filter === "today") {
    return now.toISOString().split("T")[0];
  }
  if (filter === "7days") {
    const d = new Date(now);
    d.setDate(d.getDate() - 7);
    return d.toISOString().split("T")[0];
  }
  if (filter === "month") {
    const d = new Date(now.getFullYear(), now.getMonth(), 1);
    return d.toISOString().split("T")[0];
  }
  return undefined;
}

export function useTransactions() {
  const session = useAuthStore((state) => state.session);

  // Filter & Search State
  const [transactions, setTransactions] = React.useState<TransactionListItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [dateFilter, setDateFilter] = React.useState<string>("all");

  // Transaction Detail State
  const [selectedTxDetail, setSelectedTxDetail] = React.useState<TransactionWithItems | null>(null);

  // Reprint Receipt State
  const [reprintData, setReprintData] = React.useState<ReceiptData | null>(null);
  const [isReprintOpen, setIsReprintOpen] = React.useState(false);

  // Return / Refund State
  const [isReturnDialogOpen, setIsReturnDialogOpen] = React.useState(false);
  const [returnItems, setReturnItems] = React.useState<ReturnItemState[]>([]);
  const [returnReason, setReturnReason] = React.useState("");
  const [isProcessingReturn, setIsProcessingReturn] = React.useState(false);

  // Load Transactions
  const loadTransactions = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const dateFrom = calculateDateFrom(dateFilter);
      const res = await transactionService.getTransactions({
        search: search.trim() || undefined,
        dateFrom,
        pageSize: 100,
      });
      setTransactions(res.data);
    } catch (err) {
      toast.error("Gagal memuat riwayat transaksi");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [search, dateFilter]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      loadTransactions();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadTransactions]);

  // Open Detail Handler
  const handleOpenDetail = async (txId: number) => {
    try {
      const detail = await transactionService.getTransactionById(txId);
      setSelectedTxDetail(detail);
    } catch (err) {
      toast.error("Gagal memuat rincian transaksi");
      console.error(err);
    }
  };

  // Reprint Handler
  const handleReprintReceipt = async () => {
    if (!selectedTxDetail) return;
    try {
      const receipt = await printingService.buildReceiptData(selectedTxDetail);
      setReprintData(receipt);
      setIsReprintOpen(true);
    } catch (err) {
      toast.error("Gagal menyiapkan struk untuk cetak ulang.");
      console.error(err);
    }
  };

  // Return Modal Handlers
  const handleOpenReturnModal = async () => {
    if (!selectedTxDetail) return;
    try {
      const returnedMap = await returnService.getReturnedQuantities(selectedTxDetail.id);

      const initial: ReturnItemState[] = selectedTxDetail.items.map((item) => {
        const prevReturned = returnedMap[item.productId] ?? 0;
        const eligible = Math.max(0, item.quantity - prevReturned);
        return {
          transactionItemId: Number(item.id),
          productId: item.productId,
          productName: item.productName,
          unitPrice: item.priceAtSale,
          maxQty: eligible,
          returnQty: 0,
        };
      });

      setReturnItems(initial);
      setReturnReason("");
      setIsReturnDialogOpen(true);
    } catch (err) {
      toast.error("Gagal menyiapkan data retur.");
      console.error(err);
    }
  };

  const handleUpdateReturnQty = React.useCallback((productId: number, qty: number) => {
    setReturnItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, returnQty: Math.max(0, Math.min(item.maxQty, Math.round(qty))) }
          : item
      )
    );
  }, []);

  const totalRefundCalculation = React.useMemo(() => {
    return returnItems.reduce((sum, item) => sum + item.unitPrice * item.returnQty, 0);
  }, [returnItems]);

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTxDetail) return;

    if (!returnReason.trim()) {
      toast.error("Alasan retur barang wajib diisi.");
      return;
    }

    const activeReturns = returnItems
      .filter((i) => i.returnQty > 0)
      .map((i) => ({
        transactionItemId: i.transactionItemId,
        productId: i.productId,
        productName: i.productName,
        quantity: i.returnQty,
        refundAmount: i.unitPrice * i.returnQty,
      }));

    if (activeReturns.length === 0) {
      toast.error("Pilih minimal 1 item untuk diretur.");
      return;
    }

    setIsProcessingReturn(true);
    try {
      const res = await returnService.processReturn({
        transactionId: selectedTxDetail.id,
        invoiceNumber: selectedTxDetail.invoiceNumber,
        createdBy: session?.userId ?? 1,
        reason: returnReason.trim(),
        items: activeReturns,
      });

      if (!res.success) {
        toast.error(res.error);
        return;
      }

      toast.success(
        `Retur berhasil! Dana sebesar ${formatRupiah(
          res.data.totalRefund
        )} dikembalikan ke pelanggan dan stok dipulihkan.`
      );
      setIsReturnDialogOpen(false);
      setSelectedTxDetail(null);
      loadTransactions();
    } catch (err) {
      toast.error("Terjadi kesalahan saat memproses retur.");
      console.error(err);
    } finally {
      setIsProcessingReturn(false);
    }
  };

  // KPI Memoization
  const kpis = React.useMemo(() => {
    const gross = transactions.reduce((sum, t) => sum + t.total, 0);
    const returns = transactions.reduce(
      (sum, t) => sum + (t.totalReturnedAmount ?? 0),
      0
    );
    return {
      totalGrossRevenue: gross,
      totalReturnsAmount: returns,
      totalNetRevenue: gross - returns,
      totalTransactionsCount: transactions.length,
    };
  }, [transactions]);

  return {
    // States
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

    // Actions & Handlers
    handleOpenDetail,
    handleReprintReceipt,
    handleOpenReturnModal,
    handleUpdateReturnQty,
    handleSubmitReturn,
    formatRupiah,
  };
}