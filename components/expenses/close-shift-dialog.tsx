"use client";

import * as React from "react";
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
import { CurrencyInput } from "@/components/forms/currency-input";
import type { CashSession } from "@/domain/cash/types";

interface CloseShiftDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeSession: CashSession | null;
  liveTotals: {
    totalSales: number;
    totalExpenses: number;
    expectedBalance: number;
  };
  isSubmitting: boolean;
  onSubmit: (closingBalance: number) => Promise<boolean>;
  formatRupiah: (val: number) => string;
}

export function CloseShiftDialog({
  open,
  onOpenChange,
  activeSession,
  liveTotals,
  isSubmitting,
  onSubmit,
  formatRupiah,
}: CloseShiftDialogProps) {
  const [closingBalance, setClosingBalance] = React.useState(0);
  const [closeShiftNotes, setCloseShiftNotes] = React.useState("");

  React.useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setClosingBalance(liveTotals.expectedBalance);
    }
  }, [open, liveTotals.expectedBalance]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await onSubmit(closingBalance);
    if (success) {
      onOpenChange(false);
      setCloseShiftNotes("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tutup Shift Kasir</DialogTitle>
          <DialogDescription>
            Hitung dan masukkan uang fisik aktual yang ada di dalam laci kasir.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Live Calculation Summary */}
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60 space-y-1.5 text-xs font-mono">
            <div className="flex justify-between text-muted-foreground">
              <span>Modal Awal:</span>
              <span>{formatRupiah(activeSession?.openingBalance ?? 0)}</span>
            </div>
            <div className="flex justify-between text-emerald-600">
              <span>Total Penjualan Tunai:</span>
              <span>+{formatRupiah(liveTotals.totalSales)}</span>
            </div>
            <div className="flex justify-between text-destructive">
              <span>Total Pengeluaran:</span>
              <span>-{formatRupiah(liveTotals.totalExpenses)}</span>
            </div>
            <div className="flex justify-between pt-1.5 border-t border-border/40 font-bold text-sm text-primary">
              <span>Estimasi Kas Sistem:</span>
              <span>{formatRupiah(liveTotals.expectedBalance)}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="closingBal" className="font-semibold text-sm">
              Uang Kas Fisik Dihitung (Rp) *
            </Label>
            {/* Menggunakan CurrencyInput agar konsisten tanpa leading zero dan terformat */}
            <CurrencyInput
              id="closingBal"
              value={closingBalance}
              onValueChange={(val) => setClosingBalance(val)}
              className="text-xl font-mono font-bold h-12 text-center"
              autoFocus
              required
              placeholder="0"
            />
          </div>

          {/* Live Difference Display */}
          {closingBalance > 0 && (
            <div className="p-3 rounded-lg border text-xs flex items-center justify-between">
              <span className="font-semibold">Selisih Kas:</span>
              <span
                className={`font-mono font-bold text-sm ${
                  closingBalance === liveTotals.expectedBalance
                    ? "text-emerald-600"
                    : closingBalance > liveTotals.expectedBalance
                    ? "text-blue-600"
                    : "text-destructive"
                }`}
              >
                {closingBalance === liveTotals.expectedBalance
                  ? "PAS (Seimbang)"
                  : closingBalance > liveTotals.expectedBalance
                  ? `SURPLUS +${formatRupiah(closingBalance - liveTotals.expectedBalance)}`
                  : `SELISIH KURANG ${formatRupiah(closingBalance - liveTotals.expectedBalance)}`}
              </span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="closeNotes">Catatan / Alasan Selisih</Label>
            <Textarea
              id="closeNotes"
              value={closeShiftNotes}
              onChange={(e) => setCloseShiftNotes(e.target.value)}
              placeholder="Catatan kendala atau alasan jika ada selisih uang..."
              rows={2}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={isSubmitting}
              className="font-bold"
            >
              Konfirmasi Tutup Shift
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}