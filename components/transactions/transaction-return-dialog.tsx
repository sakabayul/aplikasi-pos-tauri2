"use client";

import * as React from "react";
import { Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ReturnItemState {
  transactionItemId: number;
  productId: number;
  productName: string;
  unitPrice: number;
  maxQty: number;
  returnQty: number;
}

interface TransactionReturnDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  returnItems: ReturnItemState[];
  onUpdateReturnQty: (productId: number, qty: number) => void;
  returnReason: string;
  onReasonChange: (reason: string) => void;
  totalRefundCalculation: number;
  onSubmit: (e: React.FormEvent) => void;
  isProcessingReturn: boolean;
  formatRupiah: (amount: number) => string;
}

export function TransactionReturnDialog({
  isOpen,
  onOpenChange,
  returnItems,
  onUpdateReturnQty,
  returnReason,
  onReasonChange,
  totalRefundCalculation,
  onSubmit,
  isProcessingReturn,
  formatRupiah,
}: TransactionReturnDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Proses Retur / Refund Barang</DialogTitle>
          <DialogDescription>
            Pilih item belanja yang ingin dikembalikan oleh pelanggan dan kembalikan stok ke inventori.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 py-2">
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
                      onClick={() => onUpdateReturnQty(item.productId, item.returnQty - 1)}
                      className="h-6 w-6"
                      aria-label="Kurangi jumlah retur"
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
                      onClick={() => onUpdateReturnQty(item.productId, item.returnQty + 1)}
                      disabled={item.returnQty >= item.maxQty}
                      className="h-6 w-6"
                      aria-label="Tambah jumlah retur"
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
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="Contoh: Barang cacat / kemasan rusak / kadaluarsa..."
              rows={2}
              required
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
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
  );
}