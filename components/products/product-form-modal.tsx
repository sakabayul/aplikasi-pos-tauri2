import * as React from "react";
import { Loader2 } from "lucide-react";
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
import { CurrencyInput } from "@/components/forms/currency-input";
import { QuantityInput } from "@/components/forms/quantity-input";
import type { Category, ProductWithCategory } from "@/domain/products/types";


interface ProductFormModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editingProduct: ProductWithCategory | null;
  categories: Category[];
  sku: string;
  onSkuChange: (val: string) => void;
  barcode: string;
  onBarcodeChange: (val: string) => void;
  name: string;
  onNameChange: (val: string) => void;
  formCategoryId: string;
  onCategoryChange: (val: string) => void;
  unit: string;
  onUnitChange: (val: string) => void;
  costPrice: number;
  onCostPriceChange: (val: number) => void;
  sellingPrice: number;
  onSellingPriceChange: (val: number) => void;
  stock: number;
  onStockChange: (val: number) => void;
  minStock: number;
  onMinStockChange: (val: number) => void;
  isSaving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function ProductFormModal({
  isOpen,
  onOpenChange,
  editingProduct,
  categories,
  sku,
  onSkuChange,
  barcode,
  onBarcodeChange,
  name,
  onNameChange,
  formCategoryId,
  onCategoryChange,
  unit,
  onUnitChange,
  costPrice,
  onCostPriceChange,
  sellingPrice,
  onSellingPriceChange,
  stock,
  onStockChange,
  minStock,
  onMinStockChange,
  isSaving,
  onSubmit,
}: ProductFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingProduct ? "Edit Data Produk" : "Tambah Produk Baru"}
          </DialogTitle>
          <DialogDescription>
            Lengkapi informasi produk, harga beli, harga jual, dan stok awal di bawah ini.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="sku">SKU (Kode Unik) *</Label>
              <Input
                id="sku"
                value={sku}
                onChange={(e) => onSkuChange(e.target.value)}
                placeholder="Contoh: SKU-001"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="barcode">Barcode (Opsional)</Label>
              <Input
                id="barcode"
                value={barcode}
                onChange={(e) => onBarcodeChange(e.target.value)}
                placeholder="Scan barcode / nomor"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name">Nama Produk *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="Contoh: Indomie Goreng Original 85g"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="category">Kategori</Label>
              <Select value={formCategoryId} onValueChange={onCategoryChange}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="unit">Satuan</Label>
              <Input
                id="unit"
                value={unit}
                onChange={(e) => onUnitChange(e.target.value)}
                placeholder="pcs, botol, kg, pack"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="costPrice">Harga Beli / Pokok (Rp) *</Label>
              <CurrencyInput
                id="costPrice"
                value={costPrice}
                onValueChange={onCostPriceChange}
                placeholder="0"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sellingPrice">Harga Jual (Rp) *</Label>
              <CurrencyInput
                id="sellingPrice"
                value={sellingPrice}
                onValueChange={onSellingPriceChange}
                placeholder="0"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="stock">Stok Awal</Label>
              <QuantityInput
                id="stock"
                value={stock}
                min={0}
                onValueChange={onStockChange}
                placeholder="0"
                disabled={Boolean(editingProduct)}
              />
              {editingProduct && (
                <p className="text-[11px] text-muted-foreground">
                  Gunakan menu Stok & Mutasi untuk mengubah stok produk yang sudah ada.
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="minStock">Batas Minimum Stok Alert</Label>
              <QuantityInput
                id="minStock"
                value={minStock}
                min={0}
                onValueChange={onMinStockChange}
                placeholder="0"
              />
            </div>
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
                "Simpan Produk"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}