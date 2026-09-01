import * as React from "react";
import { Loader2 } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QuantityInput } from "@/components/forms/quantity-input";
import { inventoryService } from "@/services/inventory/inventory.service";
import { MovementType } from "@/domain/inventory/types";
import type { ProductWithCategory } from "@/domain/products/types";

interface StockAdjustmentDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  products: ProductWithCategory[];
  userId?: number;
  onSuccess: () => void;
}

export function StockAdjustmentDialog({
  isOpen,
  onOpenChange,
  products,
  userId,
  onSuccess,
}: StockAdjustmentDialogProps) {
  const [selectedProdId, setSelectedProdId] = React.useState<string>("");
  const [adjustType, setAdjustType] = React.useState<MovementType>(MovementType.ADJUSTMENT_IN);
  const [quantity, setQuantity] = React.useState<number>(1);
  const [reason, setReason] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);

  const handleOpenChange = (open: boolean) => {
    setSelectedProdId(selectedProdId);
    setAdjustType(MovementType.ADJUSTMENT_IN);
    setQuantity(1);
    setReason("");
    onOpenChange(open);
  };

  const currentSelectedProduct = React.useMemo(
    () => products.find((p) => p.id === Number(selectedProdId)),
    [products, selectedProdId]
  );

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProdId) {
      toast.error("Pilih produk yang akan disesuaikan.");
      return;
    }
    if (quantity <= 0) {
      toast.error("Jumlah harus lebih besar dari 0.");
      return;
    }
    if (!reason.trim()) {
      toast.error("Alasan penyesuaian wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await inventoryService.adjustStock({
        productId: Number(selectedProdId),
        type: adjustType,
        quantity: Math.round(quantity),
        reason: reason.trim(),
        userId: userId ? Number(userId) : undefined,
      });

      if (!res.success) {
        toast.error(res.error);
        return;
      }

      toast.success("Mutasi stok berhasil dicatat.");
      onOpenChange(false);
      onSuccess();

      setSelectedProdId("");
      setAdjustType(MovementType.ADJUSTMENT_IN);
      setQuantity(1);
      setReason("");
    } catch (err) {
      toast.error("Terjadi kesalahan saat mencatat penyesuaian stok.");
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Koreksi / Penyesuaian Stok</DialogTitle>
          <DialogDescription>
            Catat perubahan stok fisik barang dengan alasan yang jelas untuk kebutuhan audit.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSaveAdjustment} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="adjProduct">Pilih Produk *</Label>
            <Select value={selectedProdId} onValueChange={setSelectedProdId}>
              <SelectTrigger id="adjProduct">
                <SelectValue placeholder="Pilih produk..." />
              </SelectTrigger>
              <SelectContent className="max-h-56">
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id.toString()}>
                    {p.name} ({p.sku}) — Stok: {p.stock} {p.unit}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {currentSelectedProduct && (
            <div className="p-3 rounded-lg bg-muted/40 border border-border/50 text-xs flex justify-between items-center">
              <span>Stok saat ini:</span>
              <span className="font-bold text-sm">
                {currentSelectedProduct.stock} {currentSelectedProduct.unit}
              </span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="adjType">Tipe Penyesuaian *</Label>
            <Select
              value={adjustType}
              onValueChange={(val) => setAdjustType(val as MovementType)}
            >
              <SelectTrigger id="adjType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={MovementType.ADJUSTMENT_IN}>
                  Koreksi Tambah (+) — Penemuan stok / koreksi fisik
                </SelectItem>
                <SelectItem value={MovementType.PURCHASE}>
                  Pembelian Masuk (+) — Tambahan stok dari supplier
                </SelectItem>
                <SelectItem value={MovementType.ADJUSTMENT_OUT}>
                  Koreksi Kurang (-) — Koreksi stok fisik berkurang
                </SelectItem>
                <SelectItem value={MovementType.DAMAGE}>
                  Barang Rusak (-) — Rusak / kadaluarsa
                </SelectItem>
                <SelectItem value={MovementType.LOSS}>
                  Barang Hilang (-) — Selisih opname
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="adjQty">Jumlah Kuantitas *</Label>
            <QuantityInput
              id="adjQty"
              value={quantity}
              min={1}
              onValueChange={(value) => setQuantity(value)}
              placeholder="0"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="adjReason">Alasan Penyesuaian (Wajib Diisi) *</Label>
            <Input
              id="adjReason"
              placeholder="Contoh: Stok opname bulanan, barang rusak saat kirim..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>

          <DialogFooter className="pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSaving} className="font-semibold">
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                "Simpan Penyesuaian"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}