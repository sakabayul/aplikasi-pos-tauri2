"use client";

import * as React from "react";
import { ReceiptText, Banknote, RotateCcw, Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TransactionKpiCardsProps {
  totalTransactionsCount: number;
  totalGrossRevenue: number;
  totalReturnsAmount: number;
  totalNetRevenue: number;
  formatRupiah: (amount: number) => string;
}

export function TransactionKpiCards({
  totalTransactionsCount,
  totalGrossRevenue,
  totalReturnsAmount,
  totalNetRevenue,
  formatRupiah,
}: TransactionKpiCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Transaksi
          </CardTitle>
          <ReceiptText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalTransactionsCount} Penjualan</div>
          <p className="text-xs text-muted-foreground mt-1">Struk tercatat di sistem</p>
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Omzet Kotor
          </CardTitle>
          <Banknote className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono">
            {formatRupiah(totalGrossRevenue)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Nominal asli pada struk</p>
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Retur
          </CardTitle>
          <RotateCcw className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-destructive">
            {formatRupiah(totalReturnsAmount)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Pengembalian dana ke pembeli</p>
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Pendapatan Bersih
          </CardTitle>
          <Receipt className="h-4 w-4 text-emerald-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
            {formatRupiah(totalNetRevenue)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Omzet kotor dikurangi retur</p>
        </CardContent>
      </Card>
    </div>
  );
}