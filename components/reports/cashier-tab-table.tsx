import { Users } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LoadingState } from "@/components/feedback/loading-state";
import { EmptyState } from "@/components/feedback/empty-state";
import type { CashierReportRow } from "@/domain/report";


interface CashierTabTableProps {
  isLoading: boolean;
  cashierRows: CashierReportRow[];
  formatRupiah: (amount: number) => string;
}

export function CashierTabTable({
  isLoading,
  cashierRows,
  formatRupiah,
}: CashierTabTableProps) {
  return (
    <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
      {isLoading ? (
        <LoadingState message="Memuat kinerja kasir..." />
      ) : cashierRows.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Belum ada data kasir"
          description="Data transaksi per kasir akan muncul setelah kasir menyelesaikan transaksi POS."
        />
      ) : (
        <Table>
          <caption className="sr-only">Laporan kinerja transaksi per kasir</caption>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead>Nama Operator / Kasir</TableHead>
              <TableHead className="text-center">Jumlah Transaksi</TableHead>
              <TableHead className="text-right">Penjualan Kotor</TableHead>
              <TableHead className="text-right">Retur Dilayani</TableHead>
              <TableHead className="text-right">Penjualan Bersih</TableHead>
              <TableHead className="text-right">Rata-rata Nilai Struk</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cashierRows.map((c) => (
              <TableRow key={c.cashierId}>
                <TableCell className="font-semibold text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                      {c.cashierName.charAt(0).toUpperCase()}
                    </div>
                    <span>{c.cashierName}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center font-bold text-sm font-mono">
                  {c.transactionCount} Transaksi
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-muted-foreground">
                  {formatRupiah(c.totalSales)}
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-destructive">
                  {c.totalReturns > 0 ? `-${formatRupiah(c.totalReturns)}` : "Rp 0"}
                </TableCell>
                <TableCell className="text-right font-mono font-bold text-sm text-emerald-600">
                  {formatRupiah(c.netSales)}
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-foreground">
                  {formatRupiah(c.averageTransaction)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}