import * as React from "react";

import { Users, Banknote, Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";


interface CustomerKPIsProps {
  totalCustomers: number;
  totalSpentByMembers: number;
  averageSpent: number;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const CustomerKPIs = React.memo(function CustomerKPIs({
  totalCustomers,
  totalSpentByMembers,
  averageSpent,
}: CustomerKPIsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Pelanggan Terdaftar
          </CardTitle>
          <Users className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalCustomers} Pelanggan</div>
          <p className="text-xs text-muted-foreground mt-1">Basis data member aktif</p>
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Belanja Pelanggan
          </CardTitle>
          <Banknote className="h-4 w-4 text-emerald-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
            {formatRupiah(totalSpentByMembers)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Akumulasi transaksi member</p>
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Rata-rata Belanja / Member
          </CardTitle>
          <Receipt className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono">
            {formatRupiah(averageSpent)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Nilai kontribusi rata-rata</p>
        </CardContent>
      </Card>
    </div>
  );
});