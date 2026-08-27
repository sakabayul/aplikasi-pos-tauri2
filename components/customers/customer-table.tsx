import * as React from "react";
import { Phone, Mail, MapPin, Pencil, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingState } from "@/components/feedback/loading-state";
import type { CustomerWithStats } from "@/hooks/use-customers";

interface CustomerTableProps {
  customers: CustomerWithStats[];
  isLoading: boolean;
  onEdit: (customer: CustomerWithStats) => void;
  onDelete: (customer: CustomerWithStats) => void;
  onCreateNew: () => void;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const CustomerTable = React.memo(function CustomerTable({
  customers,
  isLoading,
  onEdit,
  onDelete,
  onCreateNew,
}: CustomerTableProps) {
  if (isLoading) {
    return <LoadingState message="Memuat data pelanggan..." />;
  }

  if (customers.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Belum ada data pelanggan"
        description="Tambahkan kontak pelanggan untuk memudahkan pelacakan histori transaksi."
        actionLabel="Tambah Pelanggan Baru"
        onAction={onCreateNew}
      />
    );
  }

  return (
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
            <TableCell className="text-xs text-muted-foreground max-w-50 truncate">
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
                  onClick={() => onEdit(c)}
                  aria-label={`Edit ${c.name}`}
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(c)}
                  aria-label={`Hapus ${c.name}`}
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
  );
});