import { Banknote, Package, ArrowDownLeft, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";


interface ReportsKpiCardsProps {
  totalNetRevenue: number;
  totalTransactionsCount: number;
  totalReturns: number;
  totalCogs: number;
  totalExpenses: number;
  totalNetProfit: number;
  formatRupiah: (amount: number) => string;
}

export function ReportsKpiCards({
  totalNetRevenue,
  totalTransactionsCount,
  totalReturns,
  totalCogs,
  totalExpenses,
  totalNetProfit,
  formatRupiah,
}: ReportsKpiCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Omzet Penjualan
          </CardTitle>
          <Banknote className="h-4 w-4 text-emerald-600" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
            {formatRupiah(totalNetRevenue)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Dari {totalTransactionsCount} transaksi (potongan retur: {formatRupiah(totalReturns)})
          </p>
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total HPP (Modal Barang)
          </CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-muted-foreground">
            {formatRupiah(totalCogs)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Beban pokok barang terjual
          </p>
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Beban Pengeluaran Toko
          </CardTitle>
          <ArrowDownLeft className="h-4 w-4 text-destructive" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-destructive">
            -{formatRupiah(totalExpenses)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Biaya operasional & rutin
          </p>
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Laba Bersih Toko
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-primary" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-primary">
            {formatRupiah(totalNetProfit)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Omzet - HPP - Pengeluaran
          </p>
        </CardContent>
      </Card>
    </div>
  );
}