"use client";

import * as React from "react";
import { Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ReceiptView } from "./receipt-view";
import { printingService } from "@/services/printing/printing.service";
import type { ReceiptData, ReceiptPaperFormat } from "@/services/printing/receipt.types";

interface ReceiptPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  receiptData: ReceiptData | null;
  defaultFormat?: ReceiptPaperFormat;
}

export function ReceiptPreviewDialog({
  open,
  onOpenChange,
  receiptData,
  defaultFormat = "58mm",
}: ReceiptPreviewDialogProps) {
  const [format, setFormat] = React.useState<ReceiptPaperFormat>(defaultFormat);

  if (!receiptData) return null;

  const handlePrint = () => {
    try {
      printingService.printReceipt(receiptData, format);
      toast.success("Dokumen struk dikirim ke antrean cetak.");
    } catch (err) {
      toast.error("Gagal mencetak struk.");
      console.error(err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between pr-4">
            <DialogTitle className="text-base font-bold">
              Preview Struk Transaksi
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs">
            Pilih format kertas dan cetak struk belanja pelanggan.
          </DialogDescription>
        </DialogHeader>

        {/* Paper Format Switcher */}
        <div className="flex items-center justify-center gap-2 py-1">
          <Button
            type="button"
            variant={format === "58mm" ? "default" : "outline"}
            size="sm"
            onClick={() => setFormat("58mm")}
            className="h-7 px-3 text-xs"
          >
            Thermal 58mm
          </Button>
          <Button
            type="button"
            variant={format === "80mm" ? "default" : "outline"}
            size="sm"
            onClick={() => setFormat("80mm")}
            className="h-7 px-3 text-xs"
          >
            Thermal 80mm
          </Button>
        </div>

        {/* Visual Receipt Paper */}
        <div className="py-2 flex justify-center bg-neutral-100 dark:bg-neutral-900 rounded-xl p-3 border border-border/50">
          <ReceiptView data={receiptData} format={format} />
        </div>

        <DialogFooter className="gap-2 sm:justify-between pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Tutup
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handlePrint}
            className="font-bold gap-1.5"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak Struk Sekarang</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
