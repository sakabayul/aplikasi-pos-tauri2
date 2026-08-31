"use client";

import * as React from "react";
import { Printer, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import type { TransactionWithItems } from "@/domain/transactions/types";

interface TransactionDetailDialogProps {
  selectedTxDetail: TransactionWithItems | null;
  onClose: () => void;
  onReprint: () => void;
  onOpenReturnModal: () => void;
  formatRupiah: (amount: number) => string;
}

export function TransactionDetailDialog({
  selectedTxDetail,
  onClose,
  onReprint,
  onOpenReturnModal,
  formatRupiah,
}: TransactionDetailDialogProps) {
  const isOpen = selectedTxDetail !== null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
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

            {/* Financial Totals Breakdown (Diperbaiki dari kode ganda sebelumnya) */}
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
                  {formatRupiah(
                    selectedTxDetail.total - (selectedTxDetail.totalReturnedAmount ?? 0)
                  )}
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
          </div>
        )}

        <DialogFooter className="gap-2 sm:justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onReprint}
              className="gap-1.5 font-semibold"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak Ulang (Reprint)</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenReturnModal}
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
          <Button variant="secondary" size="sm" onClick={onClose}>
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}