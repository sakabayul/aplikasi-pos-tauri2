import * as React from "react";

import { toast } from "sonner";
import type { Customer } from "@/domain/customers/types";
import { customerService } from "@/services/customers/customer.service";


export type CustomerWithStats = Customer & {
  totalTransactions?: number;
  totalSpent?: number;
};

export function useCustomers() {
  const [customers, setCustomers] = React.useState<CustomerWithStats[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");

  // Form State
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingCustomer, setEditingCustomer] = React.useState<Customer | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Delete State
  const [deletingCustomer, setDeletingCustomer] = React.useState<Customer | null>(null);

  const fetchCustomers = React.useCallback(async (query: string, signal?: AbortSignal) => {
    setIsLoading(true);
    try {
      const res = await customerService.getCustomers({
        search: query.trim() || undefined,
        pageSize: 100,
      });
      if (!signal?.aborted) {
        setCustomers(res.data);
      }
    } catch (err) {
      if (!signal?.aborted) {
        toast.error("Gagal memuat data pelanggan");
        console.error(err);
      }
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  // Debounced fetch untuk Search
  React.useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchCustomers(search, controller.signal);
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, fetchCustomers]);

  const handleOpenCreate = () => {
    setEditingCustomer(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setIsFormOpen(true);
  };

  const handleSaveCustomer = async (formData: { name: string; phone: string; email: string; address: string }) => {
    if (!formData.name.trim()) {
      toast.error("Nama pelanggan wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        phone: formData.phone || null,
        email: formData.email || null,
        address: formData.address || null,
      };

      const res = editingCustomer
        ? await customerService.updateCustomer(editingCustomer.id, payload)
        : await customerService.createCustomer(payload);

      if (!res.success) {
        toast.error(res.error ?? "Gagal menyimpan data.");
        return;
      }

      toast.success(
        editingCustomer
          ? `Pelanggan '${formData.name}' berhasil diperbarui.`
          : `Pelanggan '${formData.name}' berhasil ditambahkan.`
      );
      setIsFormOpen(false);
      fetchCustomers(search);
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
      fetchCustomers(search);
    } catch (err) {
      toast.error("Terjadi kesalahan saat menghapus pelanggan.");
      console.error(err);
    }
  };

  // Memoized KPIs untuk Performance
  const metrics = React.useMemo(() => {
    const totalCustomers = customers.length;
    const totalSpentByMembers = customers.reduce((sum, c) => sum + (c.totalSpent ?? 0), 0);
    const averageSpent = totalCustomers > 0 ? Math.round(totalSpentByMembers / totalCustomers) : 0;

    return { totalCustomers, totalSpentByMembers, averageSpent };
  }, [customers]);

  return {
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
  };
}