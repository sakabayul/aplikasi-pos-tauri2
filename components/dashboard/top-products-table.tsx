import * as React from "react";
import Link from "next/link";
import { Package, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/feedback/empty-state";
import { formatRupiah } from "@/lib/utils";
import type { DashboardKPIs } from "@/domain/dashboard/types";

interface TopProductsTableProps {
  products: DashboardKPIs["topProducts"];
}

export const TopProductsTable = React.memo(function TopProductsTable({
  products,
}: TopProductsTableProps) {
  return (
    <Card className="border-border/60 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div className="mr-5">
          <CardTitle className="text-base font-bold">5 Produk Paling Laris Hari Ini</CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            Peringkat produk teratas berdasarkan kuantitas penjualan
          </p>
        </div>
        <Link href="/reports">
          <Button variant="ghost" size="sm" className="text-xs gap-1">
            <span>Laporan Lengkap</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {products.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Package}
              title="Belum ada data penjualan"
              description="Mulai penjualan di POS kasir untuk melihat peringkat produk terlaris."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="w-12 text-center">#</TableHead>
                <TableHead>Nama Produk</TableHead>
                <TableHead className="text-center">Kuantitas Terjual</TableHead>
                <TableHead className="text-right">Total Penjualan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p, idx) => (
                <TableRow key={p.sku}>
                  <TableCell className="text-center font-bold text-xs text-muted-foreground">
                    {idx + 1}
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-sm">{p.name}</div>
                    <div className="text-[10px] text-muted-foreground font-mono">{p.sku}</div>
                  </TableCell>
                  <TableCell className="text-center font-bold font-mono text-sm">
                    {p.totalQty} pcs
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-sm text-foreground">
                    {formatRupiah(p.totalRevenue)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
});