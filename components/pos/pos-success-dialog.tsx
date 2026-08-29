import * as React from "react";
import { CheckCircle2, Receipt, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";

interface CompletedTransaction {
  transactionId: number;
  invoiceNumber: string;
  total: number;
  cashReceived: number;
  change: number;
}

interface PosSuccessDialogProps {
  completedTx: CompletedTransaction | null;
  onClose: () => void;
  onOpenReceiptPreview: () => void;
  formatRupiah: (amount: number) => string;
}

export function PosSuccessDialog({
  completedTx,
  onClose,
  onOpenReceiptPreview,
  formatRupiah,
}: PosSuccessDialogProps) {
  return (
    <Dialog open={completedTx !== null} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 mb-2">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <DialogTitle className="text-xl font-bold">
          Transaksi Berhasil!
        </DialogTitle>
        <DialogDescription className="font-mono text-xs">
          No. Invoice: <span className="font-bold text-foreground">{completedTx?.invoiceNumber}</span>
        </DialogDescription>

        <div className="my-4 p-4 rounded-xl bg-muted/30 border border-border/50 space-y-2 text-sm text-left">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Belanja:</span>
            <span className="font-mono font-semibold">
              {formatRupiah(completedTx?.total ?? 0)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Uang Diterima:</span>
            <span className="font-mono font-semibold">
              {formatRupiah(completedTx?.cashReceived ?? 0)}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-border/40 text-base font-bold">
            <span>Kembalian:</span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400">
              {formatRupiah(completedTx?.change ?? 0)}
            </span>
          </div>
        </div>

        <DialogFooter className="sm:justify-center gap-2">
          <Button
            variant="outline"
            onClick={onOpenReceiptPreview}
            className="gap-1.5 font-semibold"
          >
            <Receipt className="h-4 w-4" />
            <span>Cetak Struk</span>
          </Button>
          <Button onClick={onClose} className="font-bold gap-1.5">
            <Plus className="h-4 w-4" />
            <span>Transaksi Baru</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}