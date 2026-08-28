import * as React from "react";
import Link from "next/link";
import { Banknote, ReceiptText, TrendingUp, AlertTriangle, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah } from "@/lib/utils";
import type { DashboardKPIs } from "@/domain/dashboard/types";

interface DashboardKPICardsProps {
  kpis: Pick<DashboardKPIs, "netSalesToday" | "salesToday" | "returnsToday" | "transactionCountToday" | "netProfitToday" | "lowStockCount">;
}

export const DashboardKPICards = React.memo(function DashboardKPICards({ kpis }: DashboardKPICardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Omzet Bersih */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Omzet Bersih Hari Ini
          </CardTitle>
          <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <Banknote className="h-4 w-4" aria-hidden="true" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
            {formatRupiah(kpis.netSalesToday)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Kotor: {formatRupiah(kpis.salesToday)} | Retur: -{formatRupiah(kpis.returnsToday)}
          </p>
        </CardContent>
      </Card>

      {/* Transaksi Selesai */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Transaksi Selesai
          </CardTitle>
          <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <ReceiptText className="h-4 w-4" aria-hidden="true" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{kpis.transactionCountToday} Transaksi</div>
          <p className="text-xs text-muted-foreground mt-1">Struk penjualan diterbitkan hari ini</p>
        </CardContent>
      </Card>

      {/* Estimasi Laba Bersih */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Estimasi Laba Bersih
          </CardTitle>
          <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">
            {formatRupiah(kpis.netProfitToday)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Omzet Bersih - HPP - Pengeluaran</p>
        </CardContent>
      </Card>

      {/* Peringatan Stok */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Peringatan Stok
          </CardTitle>
          <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-amber-600">{kpis.lowStockCount} Produk</div>
          <Link
            href="/inventory"
            className="text-xs text-amber-600 hover:underline flex items-center gap-1 mt-1 font-semibold focus-visible:outline-2"
          >
            <span>Lihat stok menipis</span>
            <ChevronRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
});