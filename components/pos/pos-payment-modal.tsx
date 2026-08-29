import * as React from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CurrencyInput } from "@/components/forms/currency-input";

interface PosPaymentModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  totalAmount: number;
  cashReceived: number;
  onCashReceivedChange: (amount: number) => void;
  isProcessing: boolean;
  onSubmit: (e: React.FormEvent) => void;
  getQuickCashOptions: (total: number) => number[];
  formatRupiah: (amount: number) => string;
}

export function PosPaymentModal({
  isOpen,
  onOpenChange,
  totalAmount,
  cashReceived,
  onCashReceivedChange,
  isProcessing,
  onSubmit,
  getQuickCashOptions,
  formatRupiah,
}: PosPaymentModalProps) {
  const changeAmount = Math.max(0, cashReceived - totalAmount);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pembayaran Tunai (Cash)</DialogTitle>
          <DialogDescription>
            Konfirmasi nominal uang yang diterima dari pelanggan.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 py-2">
          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-center space-y-1">
            <span className="text-xs text-muted-foreground uppercase font-semibold">
              Total Tagihan
            </span>
            <div className="text-3xl font-extrabold font-mono text-primary">
              {formatRupiah(totalAmount)}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cashReceived" className="text-sm font-semibold">
              Uang Diterima (Rp) *
            </Label>
            <CurrencyInput
              id="cashReceived"
              prefix="Rp"
              value={cashReceived}
              onValueChange={onCashReceivedChange}
              className="text-xl font-mono font-bold h-12 bg-background text-center"
              autoFocus
              required
              placeholder="0"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs text-muted-foreground font-medium">
              Pecahan Cepat:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {getQuickCashOptions(totalAmount).map((denom, i) => (
                <Button
                  key={i}
                  type="button"
                  variant={cashReceived === denom ? "default" : "outline"}
                  size="sm"
                  onClick={() => onCashReceivedChange(denom)}
                  className="h-8 px-2.5 text-xs font-mono font-semibold"
                >
                  {denom === totalAmount ? "Uang Pas" : formatRupiah(denom)}
                </Button>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60 flex items-center justify-between">
            <span className="font-semibold text-sm">Kembalian:</span>
            <span
              className={`font-mono text-lg font-bold ${
                cashReceived < totalAmount
                  ? "text-destructive"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {cashReceived < totalAmount
                ? "Uang Kurang"
                : formatRupiah(changeAmount)}
            </span>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isProcessing}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isProcessing || cashReceived < totalAmount}
              className="font-bold gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Selesaikan Transaksi
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}