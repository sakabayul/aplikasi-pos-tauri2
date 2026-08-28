"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

interface OpenShiftDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isSubmitting: boolean;
  onSubmit: (openingBalance: number) => Promise<boolean>;
}

export function OpenShiftDialog({
  open,
  onOpenChange,
  isSubmitting,
  onSubmit,
}: OpenShiftDialogProps) {
  const [openingBalance, setOpeningBalance] = React.useState(100000);
  const [openShiftNotes, setOpenShiftNotes] = React.useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (openingBalance < 0) {
      toast.error("Modal awal tidak boleh negatif.");
      return;
    }

    const success = await onSubmit(openingBalance);
    if (success) {
      onOpenChange(false);
      setOpenShiftNotes("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Buka Shift Kasir Baru</DialogTitle>
          <DialogDescription>
            Masukkan modal uang awal (kas kecil) di dalam laci kasir.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="openingBal">Modal Awal / Uang Kembalian (Rp) *</Label>
            <CurrencyInput
              id="openingBal"
              value={openingBalance}
              onValueChange={(value) => setOpeningBalance(value)}
              className="text-xl font-mono font-bold h-12 text-center"
              autoFocus
              required
              placeholder="0"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="openNotes">Catatan Shift (Opsional)</Label>
            <Input
              id="openNotes"
              value={openShiftNotes}
              onChange={(e) => setOpenShiftNotes(e.target.value)}
              placeholder="Contoh: Shift Pagi (Kasir Budi)"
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
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-700 font-bold"
            >
              Buka Shift Sekarang
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}