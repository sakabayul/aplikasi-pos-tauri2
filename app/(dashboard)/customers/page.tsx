"use client";

import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/layout/page-header";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { useCustomers } from "@/hooks/use-customers";
import { CustomerKPIs } from "@/components/customers/customer-kpis";
import { CustomerTable } from "@/components/customers/customer-table";
import { CustomerFormDialog } from "@/components/customers/customer-form-dialog";

export default function CustomersPage() {
  const {
    customers,
    isLoading,
    search,
    setSearch,
    metrics,
    isFormOpen,
    setIsFormOpen,
    editingCustomer,
    isSubmitting,
    deletingCustomer,
    setDeletingCustomer,
    handleOpenCreate,
    handleOpenEdit,
    handleSaveCustomer,
    handleDelete,
  } = useCustomers();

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

      {/* KPIs Section */}
      <CustomerKPIs
        totalCustomers={metrics.totalCustomers}
        totalSpentByMembers={metrics.totalSpentByMembers}
        averageSpent={metrics.averageSpent}
      />

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-card p-4 rounded-xl border border-border/60 shadow-xs">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari pelanggan berdasarkan nama, nomor telepon, atau email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            aria-label="Cari pelanggan"
          />
        </div>
      </div>

      {/* Customers Table Container */}
      <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
        <CustomerTable
          customers={customers}
          isLoading={isLoading}
          onEdit={handleOpenEdit}
          onDelete={setDeletingCustomer}
          onCreateNew={handleOpenCreate}
        />
      </div>

      {/* Form Dialog */}
      <CustomerFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        editingCustomer={editingCustomer}
        isSubmitting={isSubmitting}
        onSubmit={handleSaveCustomer}
      />

      {/* Confirm Delete Dialog */}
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