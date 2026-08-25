"use client";

import * as React from "react";
import {
  Users,
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  Receipt,
  Banknote,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { customerService } from "@/services/customers/customer.service";
import type { Customer } from "@/domain/customers/types";

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function CustomersPage() {
  const [customers, setCustomers] = React.useState<
    (Customer & { totalTransactions?: number; totalSpent?: number })[]
  >([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");

  // Customer Form Dialog State
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingCustomer, setEditingCustomer] = React.useState<Customer | null>(null);
  const [formData, setFormData] = React.useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Delete Confirm State
  const [deletingCustomer, setDeletingCustomer] = React.useState<Customer | null>(null);

  const loadCustomers = React.useCallback(async () => {
    try {
      const res = await customerService.getCustomers({
        search: search.trim() || undefined,
        pageSize: 100,
      });
      setCustomers(res.data);
    } catch (err) {
      toast.error("Gagal memuat data pelanggan");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  React.useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await customerService.getCustomers({
          search: search.trim() || undefined,
          pageSize: 100,
        });
        if (!active) return;
        setCustomers(res.data);
      } catch (err) {
        if (!active) return;
        toast.error("Gagal memuat data pelanggan");
        console.error(err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [search]);

  const handleOpenCreate = () => {
    setEditingCustomer(null);
    setFormData({ name: "", phone: "", email: "", address: "" });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      phone: customer.phone ?? "",
      email: customer.email ?? "",
      address: customer.address ?? "",
    });
    setIsFormOpen(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Nama pelanggan wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingCustomer) {
        const res = await customerService.updateCustomer(editingCustomer.id, {
          name: formData.name,
          phone: formData.phone || null,
          email: formData.email || null,
          address: formData.address || null,
        });
        if (!res.success) {
          toast.error(res.error);
          return;
        }
        toast.success(`Pelanggan '${formData.name}' berhasil diperbarui.`);
      } else {
        const res = await customerService.createCustomer({
          name: formData.name,
          phone: formData.phone || null,
          email: formData.email || null,
          address: formData.address || null,
        });
        if (!res.success) {
          toast.error(res.error);
          return;
        }
        toast.success(`Pelanggan '${formData.name}' berhasil ditambahkan.`);
      }

      setIsFormOpen(false);
      loadCustomers();
    } catch (err) {
      toast.error("Terjadi kesalahan saat menyimpan data.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingCustomer) return;
    try {
      const res = await customerService.deleteCustomer(deletingCustomer.id);
      if (!res.success) {
        toast.error(res.error ?? "Gagal menghapus pelanggan.");
        return;
      }
      toast.success(`Pelanggan '${deletingCustomer.name}' berhasil dihapus.`);
      setDeletingCustomer(null);
      loadCustomers();
    } catch (err) {
      toast.error("Terjadi kesalahan saat menghapus pelanggan.");
      console.error(err);
    }
  };

  // KPIs
  const totalCustomers = customers.length;
  const totalSpentByMembers = customers.reduce(
    (sum, c) => sum + (c.totalSpent ?? 0),
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Pelanggan"
        description="Kelola basis data pelanggan toko, kontak, dan riwayat transaksi belanja."
        breadcrumbs={[{ label: "Pelanggan" }]}
        actions={
          <Button onClick={handleOpenCreate} className="gap-2 font-bold">
            <Plus className="h-4 w-4" />
            <span>Tambah Pelanggan</span>
          </Button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Pelanggan Terdaftar
            </CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers} Pelanggan</div>
            <p className="text-xs text-muted-foreground mt-1">Basis data member aktif</p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Belanja Pelanggan
            </CardTitle>
            <Banknote className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {formatRupiah(totalSpentByMembers)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Akumulasi transaksi member</p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Rata-rata Belanja / Member
            </CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">
              {formatRupiah(
                totalCustomers > 0
                  ? Math.round(totalSpentByMembers / totalCustomers)
                  : 0
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Nilai kontribusi rata-rata</p>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-card p-4 rounded-xl border border-border/60 shadow-xs">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari pelanggan berdasarkan nama, nomor telepon, atau email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
        {isLoading ? (
          <LoadingState message="Memuat data pelanggan..." />
        ) : customers.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Belum ada data pelanggan"
              description="Tambahkan kontak pelanggan untuk memudahkan pelacakan histori transaksi."
              actionLabel="Tambah Pelanggan Baru"
              onAction={handleOpenCreate}
            />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead>Nama Pelanggan</TableHead>
                <TableHead>Kontak (Telepon / Email)</TableHead>
                <TableHead>Alamat</TableHead>
                <TableHead className="text-center">Total Transaksi</TableHead>
                <TableHead className="text-right">Akumulasi Belanja</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-semibold text-sm">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div>{c.name}</div>
                        <div className="text-[10px] text-muted-foreground">
                          Terdaftar: {new Date(c.createdAt).toLocaleDateString("id-ID")}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs space-y-1">
                    {c.phone && (
                      <div className="flex items-center gap-1.5 text-muted-foreground font-mono">
                        <Phone className="h-3 w-3" />
                        <span>{c.phone}</span>
                      </div>
                    )}
                    {c.email && (
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Mail className="h-3 w-3" />
                        <span>{c.email}</span>
                      </div>
                    )}
                    {!c.phone && !c.email && (
                      <span className="text-muted-foreground italic">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                    {c.address ? (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{c.address}</span>
                      </div>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell className="text-center font-semibold text-xs">
                    {c.totalTransactions ?? 0} Transaksi
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-sm">
                    {formatRupiah(c.totalSpent ?? 0)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenEdit(c)}
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeletingCustomer(c)}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Customer Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCustomer ? "Edit Data Pelanggan" : "Tambah Pelanggan Baru"}
            </DialogTitle>
            <DialogDescription>
              Isi informasi identitas dan kontak pelanggan toko.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitForm} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nama Lengkap *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="081234567890"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="budi@example.com"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address">Alamat Lengkap</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Jl. Merdeka No. 10, Jakarta..."
                rows={3}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsFormOpen(false)}
                disabled={isSubmitting}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting} className="font-bold">
                {editingCustomer ? "Simpan Perubahan" : "Tambah Pelanggan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        open={deletingCustomer !== null}
        onOpenChange={(open) => !open && setDeletingCustomer(null)}
        title="Hapus Pelanggan"
        description={`Apakah Anda yakin ingin menghapus pelanggan '${deletingCustomer?.name}'? Histori transaksi lama tetap tersimpan di sistem.`}
        confirmLabel="Hapus Pelanggan"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}
