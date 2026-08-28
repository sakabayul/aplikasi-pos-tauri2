import * as React from "react";
import { ArrowUpRight, ArrowDownLeft, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah } from "@/lib/utils";

interface CashFlowSummaryProps {
  salesToday: number;
  returnsToday: number;
  expensesToday: number;
  netSalesToday: number;
}

export const CashFlowSummary = React.memo(function CashFlowSummary({
  salesToday,
  returnsToday,
  expensesToday,
  netSalesToday,
}: CashFlowSummaryProps) {
  const netCashToday = React.useMemo(
    () => netSalesToday - expensesToday,
    [netSalesToday, expensesToday]
  );

  return (
    <Card className="border-border/60 shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold">Arus Kas Hari Ini</CardTitle>
        <p className="text-xs text-muted-foreground">Ringkasan pergerakan uang kas toko</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center justify-between p-2.5 rounded-lg bg-emerald-500/10 text-xs">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            <span>Pendapatan Kotor</span>
          </div>
          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
            +{formatRupiah(salesToday)}
          </span>
        </div>

        {returnsToday > 0 && (
          <div className="flex flex-wrap items-center justify-between p-2.5 rounded-lg bg-amber-500/10 text-xs">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-semibold">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Pengembalian Retur</span>
            </div>
            <span className="font-mono font-bold text-amber-700 dark:text-amber-300">
              -{formatRupiah(returnsToday)}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between p-2.5 rounded-lg bg-red-500/10 text-xs">
          <div className="flex items-center gap-2 text-destructive font-semibold">
            <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
            <span>Pengeluaran Toko</span>
          </div>
          <span className="font-mono font-bold text-destructive">
            -{formatRupiah(expensesToday)}
          </span>
        </div>

        <div className="flex-wrap pt-2 border-t border-border/50 flex justify-between items-center text-sm font-bold">
          <span>Kas Bersih Hari Ini:</span>
          <span className="font-mono text-primary text-base">
            {formatRupiah(netCashToday)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
});