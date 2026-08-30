import { FileSpreadsheet } from "lucide-react";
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
import type { SalesReportRow } from "@/domain/report";


interface SalesTabTableProps {
  isLoading: boolean;
  salesRows: SalesReportRow[];
  formatRupiah: (amount: number) => string;
}

export function SalesTabTable({ isLoading, salesRows, formatRupiah }: SalesTabTableProps) {
  return (
    <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
      {isLoading ? (
        <LoadingState message="Memuat laporan penjualan..." />
      ) : salesRows.length === 0 ? (
        <EmptyState
          icon={FileSpreadsheet}
          title="Tidak ada transaksi pada periode ini"
          description="Ubah filter rentang tanggal di pojok kanan atas untuk melihat data periode lain."
        />
      ) : (
        <Table>
          <caption className="sr-only">Rincian laporan penjualan harian</caption>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead>Tanggal</TableHead>
              <TableHead className="text-center">Transaksi</TableHead>
              <TableHead className="text-right">Penjualan Kotor</TableHead>
              <TableHead className="text-right">Retur</TableHead>
              <TableHead className="text-right">Pendapatan Bersih</TableHead>
              <TableHead className="text-right">HPP Bersih</TableHead>
              <TableHead className="text-right">Laba Kotor</TableHead>
              <TableHead className="text-right">Pengeluaran</TableHead>
              <TableHead className="text-right">Laba Bersih</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {salesRows.map((r) => (
              <TableRow key={r.date}>
                <TableCell className="font-mono text-xs font-semibold">
                  {new Date(r.date).toLocaleDateString("id-ID", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </TableCell>
                <TableCell className="text-center font-bold text-xs">
                  {r.transactionCount}
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-muted-foreground">
                  {formatRupiah(r.grossSales)}
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-destructive">
                  {r.totalReturns > 0 ? `-${formatRupiah(r.totalReturns)}` : "Rp 0"}
                </TableCell>
                <TableCell className="text-right font-mono font-semibold text-sm">
                  {formatRupiah(r.netRevenue)}
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-muted-foreground">
                  {formatRupiah(r.totalCogs)}
                </TableCell>
                <TableCell className="text-right font-mono font-semibold text-sm text-emerald-600">
                  {formatRupiah(r.grossProfit)}
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-destructive">
                  {r.expenses > 0 ? `-${formatRupiah(r.expenses)}` : "Rp 0"}
                </TableCell>
                <TableCell className="text-right font-mono font-bold text-sm text-primary">
                  {formatRupiah(r.netProfit)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}