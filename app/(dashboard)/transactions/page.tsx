"use client";

import * as React from "react";
import {
  Search,
  ReceiptText,
  Eye,
  Printer,
  Banknote,
  Receipt,
  RotateCcw,
  Plus,
  Minus,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { ReceiptPreviewDialog } from "@/components/pos/receipt-preview-dialog";
import { transactionService } from "@/services/transactions/transaction.service";
import { printingService } from "@/services/printing/printing.service";
import { returnService } from "@/services/transactions/return.service";
import { useAuthStore } from "@/stores/auth.store";
import type {
  Transaction,
  TransactionWithItems,
} from "@/domain/transactions/types";
import type { ReceiptData } from "@/services/printing/receipt.types";

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function TransactionsPage() {
  const session = useAuthStore((state) => state.session);

  const [transactions, setTransactions] = React.useState<
    (Transaction & { userName?: string; customerName?: string | null; totalItems?: number })[]
  >([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [dateFilter, setDateFilter] = React.useState<string>("all");
  const [selectedTxDetail, setSelectedTxDetail] = React.useState<TransactionWithItems | null>(null);

  // Reprint Receipt State
  const [reprintData, setReprintData] = React.useState<ReceiptData | null>(null);
  const [isReprintOpen, setIsReprintOpen] = React.useState(false);

  // Return / Refund State
  const [isReturnDialogOpen, setIsReturnDialogOpen] = React.useState(false);
  const [returnItems, setReturnItems] = React.useState<
    { transactionItemId: number; productId: number; productName: string; unitPrice: number; maxQty: number; returnQty: number }[]
  >([]);
  const [returnReason, setReturnReason] = React.useState("");
  const [isProcessingReturn, setIsProcessingReturn] = React.useState(false);

  const loadTransactions = React.useCallback(async () => {
    try {
      let dateFrom: string | undefined = undefined;
      const now = new Date();

      if (dateFilter === "today") {
        dateFrom = now.toISOString().split("T")[0];
      } else if (dateFilter === "7days") {
        const d = new Date(now);
        d.setDate(d.getDate() - 7);
        dateFrom = d.toISOString().split("T")[0];
      } else if (dateFilter === "month") {
        const d = new Date(now.getFullYear(), now.getMonth(), 1);
        dateFrom = d.toISOString().split("T")[0];
      }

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
    let active = true;
    async function init() {
      try {
        let dateFrom: string | undefined = undefined;
        const now = new Date();

        if (dateFilter === "today") {
          dateFrom = now.toISOString().split("T")[0];
        } else if (dateFilter === "7days") {
          const d = new Date(now);
          d.setDate(d.getDate() - 7);
          dateFrom = d.toISOString().split("T")[0];
        } else if (dateFilter === "month") {
          const d = new Date(now.getFullYear(), now.getMonth(), 1);
          dateFrom = d.toISOString().split("T")[0];
        }

        const res = await transactionService.getTransactions({
          search: search.trim() || undefined,
          dateFrom,
          pageSize: 100,
        });
        if (!active) return;
        setTransactions(res.data);
      } catch (err) {
        if (!active) return;
        toast.error("Gagal memuat riwayat transaksi");
        console.error(err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [search, dateFilter]);

  const handleOpenDetail = async (txId: number) => {
    try {
      const detail = await transactionService.getTransactionById(txId);
      setSelectedTxDetail(detail);
    } catch (err) {
      toast.error("Gagal memuat rincian transaksi");
      console.error(err);
    }
  };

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

  const handleOpenReturnModal = async () => {
    if (!selectedTxDetail) return;
    const returnedMap = await returnService.getReturnedQuantities(selectedTxDetail.id);

    const initial = selectedTxDetail.items.map((item) => {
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
  };

  const handleUpdateReturnQty = (productId: number, qty: number) => {
    setReturnItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, returnQty: Math.max(0, Math.min(item.maxQty, Math.round(qty))) }
          : item
      )
    );
  };

  const totalRefundCalculation = returnItems.reduce(
    (sum, item) => sum + item.unitPrice * item.returnQty,
    0
  );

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
        `Retur berhasil! Dana sebesar ${formatRupiah(res.data.totalRefund)} dikembalikan ke pelanggan dan stok dipulihkan.`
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

  // KPI Calculations
  const totalGrossRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
  const totalReturnsAmount = transactions.reduce((sum, t) => sum + (t.totalReturnedAmount ?? 0), 0);
  const totalNetRevenue = totalGrossRevenue - totalReturnsAmount;
  const totalTransactionsCount = transactions.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Histori & Rincian Transaksi"
        description="Telusuri seluruh riwayat transaksi penjualan kasir, invoice, rincian item, dan proses retur/refund."
        breadcrumbs={[{ label: "Transaksi" }]}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Transaksi
            </CardTitle>
            <ReceiptText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTransactionsCount} Penjualan</div>
            <p className="text-xs text-muted-foreground mt-1">Struk tercatat di sistem</p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Omzet Kotor
            </CardTitle>
            <Banknote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">
              {formatRupiah(totalGrossRevenue)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Nominal asli pada struk</p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Retur
            </CardTitle>
            <RotateCcw className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-destructive">
              {formatRupiah(totalReturnsAmount)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Pengembalian dana ke pembeli</p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Pendapatan Bersih
            </CardTitle>
            <Receipt className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {formatRupiah(totalNetRevenue)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Omzet kotor dikurangi retur</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-card p-4 rounded-xl border border-border/60 shadow-xs">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari nomor invoice, nama kasir, atau pelanggan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="w-45">
              <SelectValue placeholder="Pilih Periode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Waktu</SelectItem>
              <SelectItem value="today">Hari Ini</SelectItem>
              <SelectItem value="7days">7 Hari Terakhir</SelectItem>
              <SelectItem value="month">Bulan Ini</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
        {isLoading ? (
          <LoadingState message="Memuat riwayat transaksi..." />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="Belum ada transaksi penjualan"
            description="Lakukan checkout penjualan pertama di menu POS Kasir untuk mencatat transaksi."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="w-45">No. Invoice</TableHead>
                <TableHead>Waktu Transaksi</TableHead>
                <TableHead>Kasir</TableHead>
                <TableHead className="text-center">Jumlah Item</TableHead>
                <TableHead className="text-right">Total Belanja</TableHead>
                <TableHead className="text-center">Metode</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => {
                const hasReturn = (tx.totalReturnedAmount ?? 0) > 0;
                const netAmount = tx.total - (tx.totalReturnedAmount ?? 0);

                return (
                  <TableRow key={tx.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {tx.invoiceNumber}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">
                      {new Date(tx.createdAt).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {tx.userName ?? "Kasir"}
                    </TableCell>
                    <TableCell className="text-center text-xs font-semibold">
                      {tx.totalItems ?? "-"} item
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      <div className="font-bold text-sm">{formatRupiah(tx.total)}</div>
                      {hasReturn && (
                        <div className="text-[11px] text-destructive font-semibold">
                          Retur: -{formatRupiah(tx.totalReturnedAmount!)}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="text-[10px] uppercase font-semibold">
                        {tx.paymentMethod}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      {hasReturn ? (
                        netAmount <= 0 ? (
                          <Badge variant="destructive" className="text-[10px]">
                            Diretur Total
                          </Badge>
                        ) : (
                          <Badge variant="warning" className="text-[10px] bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20">
                            Diretur Sebagian
                          </Badge>
                        )
                      ) : (
                        <Badge variant="success" className="text-[10px]">
                          Selesai
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenDetail(tx.id)}
                        className="h-8 px-2.5 text-xs gap-1 hover:bg-muted"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Rincian</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Transaction Detail Dialog */}
      <Dialog
        open={selectedTxDetail !== null}
        onOpenChange={(open) => !open && setSelectedTxDetail(null)}
      >
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between pr-6">
              <div>
                <DialogTitle className="text-lg font-bold">
                  Rincian Transaksi
                </DialogTitle>
                <DialogDescription className="font-mono text-xs text-primary font-semibold mt-0.5">
                  {selectedTxDetail?.invoiceNumber}
                </DialogDescription>
              </div>
              <Badge variant="success" className="text-xs">
                Lunas
              </Badge>
            </div>
          </DialogHeader>

          {selectedTxDetail && (
            <div className="space-y-4 py-2 text-sm">
              {/* Meta Info */}
              <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-muted/30 border border-border/40 text-xs">
                <div>
                  <span className="text-muted-foreground">Waktu Transaksi:</span>
                  <p className="font-medium font-mono mt-0.5">
                    {new Date(selectedTxDetail.createdAt).toLocaleString("id-ID", {
                      dateStyle: "full",
                      timeStyle: "medium",
                    })}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Kasir:</span>
                  <p className="font-medium mt-0.5">
                    {selectedTxDetail.userName ?? `ID: ${selectedTxDetail.cashierId}`}
                  </p>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-2">
                <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Daftar Item Belanja
                </h4>
                <div className="rounded-lg border border-border/60 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 hover:bg-muted/30 text-xs">
                        <TableHead>Produk</TableHead>
                        <TableHead className="text-center">Qty</TableHead>
                        <TableHead className="text-right">Harga</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedTxDetail.items.map((item) => (
                        <TableRow key={item.id} className="text-xs">
                          <TableCell>
                            <div className="font-medium">{item.productName}</div>
                            <div className="text-[10px] text-muted-foreground font-mono">
                              {item.productSku}
                            </div>
                          </TableCell>
                          <TableCell className="text-center font-bold">
                            {item.quantity}
                            {(item.returnedQuantity ?? 0) > 0 && (
                              <span className="block text-[10px] text-destructive font-normal">
                                (Retur {item.returnedQuantity})
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {formatRupiah(item.priceAtSale)}
                          </TableCell>
                          <TableCell className="text-right font-mono font-semibold">
                            {formatRupiah(item.subtotal)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Financial Totals Breakdown */}
              <div className="space-y-1.5 pt-2 border-t border-border/50 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal Item:</span>
                  <span className="font-mono font-medium">
                    {formatRupiah(selectedTxDetail.subtotal)}
                  </span>
                </div>
                {selectedTxDetail.discountAmount > 0 && (
                  <div className="flex justify-between text-destructive">
                    <span>Diskon Transaksi:</span>
                    <span className="font-mono font-medium">
                      -{formatRupiah(selectedTxDetail.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-semibold pt-1 text-foreground">
                  <span>Total Transaksi Awal:</span>
                  <span className="font-mono">{formatRupiah(selectedTxDetail.total)}</span>
                </div>
                {(selectedTxDetail.totalReturnedAmount ?? 0) > 0 && (
                  <div className="flex justify-between text-destructive font-medium">
                    <span>Pengembalian Retur:</span>
                    <span className="font-mono">
                      -{formatRupiah(selectedTxDetail.totalReturnedAmount!)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-baseline pt-2 border-t border-border/50 text-base font-bold">
                  <span>Pendapatan Bersih Transaksi:</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 text-lg">
                    {formatRupiah(selectedTxDetail.total - (selectedTxDetail.totalReturnedAmount ?? 0))}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground pt-1">
                  <span>Uang Diterima ({selectedTxDetail.paymentMethod.toUpperCase()}):</span>
                  <span className="font-mono font-medium">
                    {formatRupiah(selectedTxDetail.amountPaid)}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Kembalian Awal:</span>
                  <span className="font-mono">
                    {formatRupiah(selectedTxDetail.changeAmount)}
                  </span>
                </div>
              </div>

              {/* Financial Totals */}
              <div className="space-y-1.5 pt-2 border-t border-border/50 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal Item:</span>
                  <span className="font-mono font-medium">
                    {formatRupiah(selectedTxDetail.subtotal)}
                  </span>
                </div>
                {selectedTxDetail.discountAmount > 0 && (
                  <div className="flex justify-between text-destructive">
                    <span>Diskon:</span>
                    <span className="font-mono font-medium">
                      -{formatRupiah(selectedTxDetail.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-baseline pt-2 border-t border-border/50 text-base font-bold">
                  <span>Total Tagihan:</span>
                  <span className="font-mono text-primary text-lg">
                    {formatRupiah(selectedTxDetail.total)}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground pt-1">
                  <span>Uang Diterima ({selectedTxDetail.paymentMethod.toUpperCase()}):</span>
                  <span className="font-mono font-medium">
                    {formatRupiah(selectedTxDetail.amountPaid)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Kembalian:</span>
                  <span className="font-mono">
                    {formatRupiah(selectedTxDetail.changeAmount)}
                  </span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleReprintReceipt}
                className="gap-1.5 font-semibold"
              >
                <Printer className="h-4 w-4" />
                <span>Cetak Ulang (Reprint)</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenReturnModal}
                disabled={
                  !selectedTxDetail ||
                  selectedTxDetail.items.every(
                    (item) => item.quantity - (item.returnedQuantity ?? 0) <= 0
                  )
                }
                className="gap-1.5 font-semibold text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/20"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Proses Retur / Refund</span>
              </Button>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSelectedTxDetail(null)}
            >
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Return / Refund Dialog ────────────────────────────────────── */}
      <Dialog open={isReturnDialogOpen} onOpenChange={setIsReturnDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Proses Retur / Refund Barang</DialogTitle>
            <DialogDescription>
              Pilih item belanja yang ingin dikembalikan oleh pelanggan dan kembalikan stok ke inventori.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitReturn} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase text-muted-foreground">
                Item Pembelian Terkait
              </Label>
              <div className="space-y-2 max-h-55 overflow-y-auto pr-1">
                {returnItems.map((item) => (
                  <div
                    key={item.productId}
                    className="p-2.5 rounded-lg border border-border/60 bg-muted/20 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{item.productName}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">
                        {formatRupiah(item.unitPrice)} (Maks: {item.maxQty} pcs)
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => handleUpdateReturnQty(item.productId, item.returnQty - 1)}
                        className="h-6 w-6"
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="font-mono font-bold w-6 text-center text-sm">
                        {item.returnQty}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => handleUpdateReturnQty(item.productId, item.returnQty + 1)}
                        disabled={item.returnQty >= item.maxQty}
                        className="h-6 w-6"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>

                    <div className="text-right font-mono font-bold w-24">
                      {formatRupiah(item.unitPrice * item.returnQty)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total Refund Display */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
              <span className="font-semibold text-sm">Total Pengembalian Dana:</span>
              <span className="font-mono text-lg font-bold text-amber-700 dark:text-amber-300">
                {formatRupiah(totalRefundCalculation)}
              </span>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reason">Alasan Pengembalian (Wajib) *</Label>
              <Textarea
                id="reason"
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Contoh: Barang cacat / kemasan rusak / kadaluarsa..."
                rows={2}
                required
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsReturnDialogOpen(false)}
                disabled={isProcessingReturn}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isProcessingReturn || totalRefundCalculation <= 0}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
              >
                Konfirmasi Retur & Pulihkan Stok
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ─── Reprint Receipt Dialog ─────────────────────────────────────── */}
      <ReceiptPreviewDialog
        open={isReprintOpen}
        onOpenChange={setIsReprintOpen}
        receiptData={reprintData}
      />
    </div>
  );
}
