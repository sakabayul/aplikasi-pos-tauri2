import * as React from "react";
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
import type { Category } from "@/domain/products/types";


interface CategoryManageModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  newCatName: string;
  onNewCatNameChange: (val: string) => void;
  newCatDesc: string;
  onNewCatDescChange: (val: string) => void;
  isSavingCat: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function CategoryManageModal({
  isOpen,
  onOpenChange,
  categories,
  newCatName,
  onNewCatNameChange,
  newCatDesc,
  onNewCatDescChange,
  isSavingCat,
  onSubmit,
}: CategoryManageModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Kelola Kategori Produk</DialogTitle>
          <DialogDescription>Daftar kategori produk toko retail.</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-3 pb-3 border-b border-border/50">
          <div className="space-y-1.5">
            <Label htmlFor="catName">Nama Kategori Baru</Label>
            <Input
              id="catName"
              placeholder="Contoh: Elektronik, Bumbu Dapur"
              value={newCatName}
              onChange={(e) => onNewCatNameChange(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="catDesc">Deskripsi (Opsional)</Label>
            <Input
              id="catDesc"
              placeholder="Keterangan kategori"
              value={newCatDesc}
              onChange={(e) => onNewCatDescChange(e.target.value)}
            />
          </div>
          <Button type="submit" size="sm" disabled={isSavingCat} className="w-full">
            {isSavingCat ? "Menambahkan..." : "Tambah Kategori"}
          </Button>
        </form>

        <div className="max-h-60 overflow-y-auto space-y-1 py-1">
          <p className="text-xs font-semibold text-muted-foreground mb-2">
            Kategori Terdaftar:
          </p>
          {categories.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between p-2 rounded-lg bg-muted/30 border border-border/40 text-sm"
            >
              <div>
                <p className="font-medium">{c.name}</p>
                {c.description && (
                  <p className="text-xs text-muted-foreground">{c.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}