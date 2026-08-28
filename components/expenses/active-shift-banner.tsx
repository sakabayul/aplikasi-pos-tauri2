"use client";

import * as React from "react";
import { Unlock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { type CashSession } from "@/domain/cash/types";

interface ActiveShiftBannerProps {
  activeSession: (CashSession & { userName?: string }) | null;
  sessionName?: string;
  liveTotals: {
    totalSales: number;
    totalExpenses: number;
    expectedBalance: number;
  };
  onOpenShiftClick: () => void;
  formatRupiah: (val: number) => string;
}

export function ActiveShiftBanner({
  activeSession,
  sessionName,
  liveTotals,
  onOpenShiftClick,
  formatRupiah,
}: ActiveShiftBannerProps) {
  if (!activeSession) {
    return (
      <Card className="border-amber-500/40 bg-amber-500/5">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <div>
              <h4 className="font-bold text-sm text-amber-900 dark:text-amber-200">
                Belum ada Shift Kasir yang Dibuka
              </h4>
              <p className="text-xs text-muted-foreground">
                Buka shift kasir terlebih dahulu untuk mencatat modal awal sebelum memulai transaksi POS.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={onOpenShiftClick}
            className="bg-emerald-600 hover:bg-emerald-700 font-bold"
          >
            Buka Shift Sekarang
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-emerald-500/40 bg-emerald-500/5 dark:bg-emerald-950/20">
      <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
            <Unlock className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-sm">Shift Kasir Sedang Aktif</h4>
              <Badge variant="success" className="text-[10px]">
                LIVE
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Dibuka oleh <span className="font-semibold">{sessionName ?? "Kasir"}</span> pada{" "}
              {new Date(activeSession.openedAt).toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
          <div className="text-left sm:text-right">
            <span className="text-muted-foreground block text-[10px] uppercase">Modal Awal</span>
            <span className="font-bold">{formatRupiah(activeSession.openingBalance)}</span>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-muted-foreground block text-[10px] uppercase">Penjualan Tunai</span>
            <span className="font-bold text-emerald-600">{formatRupiah(liveTotals.totalSales)}</span>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-muted-foreground block text-[10px] uppercase">Pengeluaran</span>
            <span className="font-bold text-destructive">-{formatRupiah(liveTotals.totalExpenses)}</span>
          </div>
          <div className="text-left sm:text-right p-2 rounded-lg bg-background border border-emerald-500/30">
            <span className="text-muted-foreground block text-[10px] uppercase font-sans">
              Estimasi Kas di Laci
            </span>
            <span className="font-extrabold text-sm text-primary">
              {formatRupiah(liveTotals.expectedBalance)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}