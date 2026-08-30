import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";


interface ProfitLossTabCardProps {
  totalGrossSales: number;
  totalReturns: number;
  totalNetRevenue: number;
  totalCogs: number;
  totalGrossProfit: number;
  totalExpenses: number;
  totalNetProfit: number;
  formatRupiah: (amount: number) => string;
}

export function ProfitLossTabCard({
  totalGrossSales,
  totalReturns,
  totalNetRevenue,
  totalCogs,
  totalGrossProfit,
  totalExpenses,
  totalNetProfit,
  formatRupiah,
}: ProfitLossTabCardProps) {
  return (
    <Card className="border-border/60 mx-auto shadow-xs">
      <CardHeader>
        <CardTitle className="text-base font-bold">
          Laporan Laba Rugi Komprehensif
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Rekonsiliasi finansial dari pendapatan, beban pokok penjualan, dan beban operasional.
        </p>
      </CardHeader>
      <CardContent className="space-y-4 font-mono text-sm">
        {/* Revenue */}
        <div className="space-y-2 pb-3 border-b border-border/40">
          <div className="flex justify-between text-muted-foreground hover:bg-white/10">
            <span>1. PENJUALAN KOTOR (GROSS SALES)</span>
            <span>{formatRupiah(totalGrossSales)}</span>
          </div>
          <div className="flex justify-between text-destructive hover:bg-white/10">
            <span>   RETUR PENJUALAN</span>
            <span>-{formatRupiah(totalReturns)}</span>
          </div>
          <div className="flex justify-between font-bold pt-2 border-t border-dashed border-border/50 text-foreground hover:bg-white/10">
            <span>= PENDAPATAN BERSIH (NET REVENUE)</span>
            <span className="text-emerald-600">{formatRupiah(totalNetRevenue)}</span>
          </div>
        </div>

        {/* COGS */}
        <div className="space-y-2 pb-3 border-b border-border/40">
          <div className="flex justify-between text-muted-foreground hover:bg-white/10">
            <span>2. HARGA POKOK PENJUALAN BERSIH (HPP / MODAL BARANG)</span>
            <span className="text-destructive font-semibold">-{formatRupiah(totalCogs)}</span>
          </div>
          <div className="flex justify-between font-bold pt-2 border-t border-dashed border-border/50 text-foreground hover:bg-white/10">
            <span>= LABA KOTOR (GROSS PROFIT)</span>
            <span className="text-emerald-600">{formatRupiah(totalGrossProfit)}</span>
          </div>
        </div>

        {/* Expenses */}
        <div className="space-y-2 pb-3 border-b border-border/40">
          <div className="flex justify-between text-muted-foreground hover:bg-white/10">
            <span>3. BEBAN BIAYA OPERASIONAL & TOKO</span>
            <span className="text-destructive font-semibold">-{formatRupiah(totalExpenses)}</span>
          </div>
        </div>

        {/* Net Profit */}
        <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 flex justify-between items-center text-base font-extrabold text-primary">
          <span>LABA BERSIH BERJALAN (NET PROFIT)</span>
          <span className="text-xl">{formatRupiah(totalNetProfit)}</span>
        </div>
      </CardContent>
    </Card>
  );
}