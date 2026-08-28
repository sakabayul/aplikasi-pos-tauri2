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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CurrencyInput } from "@/components/forms/currency-input";
import type { ExpenseCategory } from "@/domain/expenses/types";

interface ExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: ExpenseCategory[];
  isSubmitting: boolean;
  onSubmit: (data: {
    categoryId: number;
    categoryName: string;
    description: string;
    amount: number;
  }) => Promise<boolean>;
}

export function ExpenseDialog({
  open,
  onOpenChange,
  categories,
  isSubmitting,
  onSubmit,
}: ExpenseDialogProps) {
  const [formData, setFormData] = React.useState({
    categoryId: 1,
    categoryName: "Operasional Toko",
    description: "",
    amount: 0,
  });

  const selectedCategory = categories.find((category) => category.id === formData.categoryId) ?? categories[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.amount <= 0) {
      toast.error("Nominal pengeluaran harus lebih dari 0.");
      return;
    }
    if (!formData.description.trim()) {
      toast.error("Keterangan pengeluaran wajib diisi.");
      return;
    }

    const success = await onSubmit({
      ...formData,
      categoryId: selectedCategory?.id ?? formData.categoryId,
      categoryName: selectedCategory?.name ?? formData.categoryName,
    });
    if (success) {
      onOpenChange(false);
      setFormData({
        categoryId: categories[0]?.id ?? 1,
        categoryName: categories[0]?.name ?? "Operasional Toko",
        description: "",
        amount: 0,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Catat Pengeluaran Toko</DialogTitle>
          <DialogDescription>
            Catat biaya operasional toko harian.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="category">Kategori Pengeluaran</Label>
            <Select
              value={String(selectedCategory?.id ?? formData.categoryId)}
              onValueChange={(val) => {
                const selectedCat = categories.find((c) => c.id === Number(val));
                setFormData((prev) => ({
                  ...prev,
                  categoryId: Number(val),
                  categoryName: selectedCat?.name ?? "",
                }));
              }}
            >
              <SelectTrigger id="category">
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>

              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="desc">Keterangan Pengeluaran *</Label>
            <Input
              id="desc"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Contoh: Beli kantong kresek & lakban"
              required
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="amount">Nominal Biaya (Rp) *</Label>
            <CurrencyInput
              id="amount"
              value={formData.amount}
              onValueChange={(val) => setFormData({ ...formData, amount: val })}
              className="font-mono text-base font-bold"
              placeholder="0"
              required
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
            <Button type="submit" disabled={isSubmitting} className="font-bold">
              Simpan Pengeluaran
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}