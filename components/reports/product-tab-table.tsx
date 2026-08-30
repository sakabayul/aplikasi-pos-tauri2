import { Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import type { ProductPerformanceRow } from "@/domain/report";


interface ProductTabTableProps {
  isLoading: boolean;
  productRows: ProductPerformanceRow[];
  formatRupiah: (amount: number) => string;
}

export function ProductTabTable({
  isLoading,
  productRows,
  formatRupiah,
}: ProductTabTableProps) {
  return (
    <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
      {isLoading ? (
        <LoadingState message="Memuat performa produk..." />
      ) : productRows.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Belum ada data produk"
          description="Data produk akan muncul setelah produk terdaftar dan terjadi penjualan."
        />
      ) : (
        <Table>
          <caption className="sr-only">Performa produk terlaris dan stok</caption>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead>Nama Produk & SKU</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead className="text-center">Kuantitas Terjual</TableHead>
              <TableHead className="text-right">Total Omzet</TableHead>
              <TableHead className="text-right">Kontribusi Laba</TableHead>
              <TableHead className="text-center">Sisa Stok Fisik</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {productRows.map((p) => (
              <TableRow key={p.productId}>
                <TableCell>
                  <div className="font-semibold text-sm">{p.productName}</div>
                  <div className="text-[10px] text-muted-foreground font-mono">
                    {p.sku}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-[10px]">
                    {p.categoryName}
                  </Badge>
                </TableCell>
                <TableCell className="text-center font-mono font-bold text-sm">
                  {p.totalQtySold} pcs
                </TableCell>
                <TableCell className="text-right font-mono font-semibold text-sm">
                  {formatRupiah(p.totalRevenue)}
                </TableCell>
                <TableCell className="text-right font-mono font-bold text-sm text-emerald-600">
                  {formatRupiah(p.totalProfit)}
                </TableCell>
                <TableCell className="text-center font-mono text-xs">
                  <Badge
                    variant={p.currentStock <= 5 ? "destructive" : "secondary"}
                    className="text-[10px]"
                  >
                    {p.currentStock} unit
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}