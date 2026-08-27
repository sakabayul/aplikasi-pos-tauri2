import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import type { Customer } from "@/domain/customers/types";


interface CustomerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingCustomer: Customer | null;
  isSubmitting: boolean;
  onSubmit: (data: { name: string; phone: string; email: string; address: string }) => void;
}

// Inner Component: Mengelola Form State tanpa useEffect
function CustomerFormContent({
  editingCustomer,
  isSubmitting,
  onCancel,
  onSubmit,
}: {
  editingCustomer: Customer | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (data: { name: string; phone: string; email: string; address: string }) => void;
}) {
  // Inisialisasi state langsung dari props (hanya berjalan 1x saat komponen di-mount)
  const [formData, setFormData] = React.useState({
    name: editingCustomer?.name ?? "",
    phone: editingCustomer?.phone ?? "",
    email: editingCustomer?.email ?? "",
    address: editingCustomer?.address ?? "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-2">
      <div className="space-y-1.5">
        <Label htmlFor="name">Nama Lengkap *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          placeholder="Contoh: Budi Santoso"
          required
          autoFocus
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="phone">No. Telepon / WhatsApp</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
            placeholder="081234567890"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="budi@example.com"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="address">Alamat Lengkap</Label>
        <Textarea
          id="address"
          value={formData.address}
          onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
          placeholder="Jl. Merdeka No. 10, Jakarta..."
          rows={3}
        />
      </div>

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Batal
        </Button>
        <Button type="submit" disabled={isSubmitting} className="font-bold">
          {editingCustomer ? "Simpan Perubahan" : "Tambah Pelanggan"}
        </Button>
      </DialogFooter>
    </form>
  );
}

// Outer Component: Dialog Container
export function CustomerFormDialog({
  open,
  onOpenChange,
  editingCustomer,
  isSubmitting,
  onSubmit,
}: CustomerFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editingCustomer ? "Edit Data Pelanggan" : "Tambah Pelanggan Baru"}
          </DialogTitle>
          <DialogDescription>
            Isi informasi identitas dan kontak pelanggan toko.
          </DialogDescription>
        </DialogHeader>

        {/* key={editingCustomer?.id ?? "new"} memaksa React meriset form state tanpa perlu useEffect */}
        {open && (
          <CustomerFormContent
            key={editingCustomer?.id ?? "new"}
            editingCustomer={editingCustomer}
            isSubmitting={isSubmitting}
            onCancel={() => onOpenChange(false)}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}