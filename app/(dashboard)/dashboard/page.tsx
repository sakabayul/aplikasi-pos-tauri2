"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  Banknote,
  ReceiptText,
  TrendingUp,
  AlertTriangle,
  ShoppingCart,
  Package,
  Boxes,
  FileSpreadsheet,
  ArrowUpRight,
  ArrowDownLeft,
  Coins,
  ChevronRight,
  RotateCcw,
  Clock,
} from "lucide-react";

// Sub Components
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingState } from "@/components/feedback/loading-state";

// Components UI
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

// Service & Type Refactored
import { useAuthStore } from "@/stores/auth.store";
import { dashboardService } from "@/services/dashboard/dashboard.service";
import type { DashboardKPIs } from "@/domain/dashboard/types";

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function DashboardPage() {
  const router = useRouter();

  const session = useAuthStore((state) => state.session);
  const [kpis, setKpis] = React.useState<DashboardKPIs | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await dashboardService.getDashboardKPIs();
        if (!active) return;
        setKpis(data);
      } catch (err) {
        if (!active) return;
        toast.error("Gagal memuat data dashboard.");
        console.error(err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F4") {
        e.preventDefault(); // Mencegah fungsi bawaan browser untuk F4 (misal: fokus URL bar pada beberapa browser)
        router.push("/pos");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    
    // Cleanup event listener saat komponen unmount
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [router]);

  if (isLoading || !kpis) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingState message="Menyiapkan ringkasan eksekutif dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Selamat Datang, ${session?.name ?? "Kasir"}! 👋`}
        description={`Ringkasan performa penjualan dan operasional toko hari ini (${new Date().toLocaleDateString(
          "id-ID",
          { weekday: "long", day: "numeric", month: "long", year: "numeric" }
        )}).`}
        breadcrumbs={[{ label: "Dashboard" }]}
        actions={
          <Link href="/pos">
            <Button size="lg" className="gap-2 font-bold shadow-md">
              <ShoppingCart className="h-4 w-4" />
              <span>Buka POS Kasir (F4)</span>
            </Button>
          </Link>
        }
      />

      {/* ─── 4 Top KPI Cards ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Omzet Bersih Hari Ini */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Omzet Bersih Hari Ini
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <Banknote className="h-4 w-4" />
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

        {/* Transaksi Hari Ini */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Transaksi Selesai
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <ReceiptText className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {kpis.transactionCountToday} Transaksi
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Struk penjualan diterbitkan hari ini
            </p>
          </CardContent>
        </Card>

        {/* Laba Bersih Hari Ini */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Estimasi Laba Bersih
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <TrendingUp className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">
              {formatRupiah(kpis.netProfitToday)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Omzet Bersih - HPP - Pengeluaran
            </p>
          </CardContent>
        </Card>

        {/* Stok Menipis */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Peringatan Stok
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {kpis.lowStockCount} Produk
            </div>
            <Link
              href="/inventory"
              className="text-xs text-amber-600 hover:underline flex items-center gap-1 mt-1 font-semibold"
            >
              <span>Lihat stok menipis</span>
              <ChevronRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* ─── Recent 5 Transactions Table ───────────────────────────────── */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>Transaksi Terakhir</span>
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              5 transaksi penjualan terbaru beserta status pengembalian retur
            </p>
          </div>
          <Link href="/transactions">
            <Button variant="ghost" size="sm" className="text-xs gap-1">
              <span>Lihat Semua</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {kpis.recentTransactions.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={ReceiptText}
                title="Belum ada transaksi"
                description="Transaksi yang berhasil dicetak akan muncul di sini."
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead>No. Invoice</TableHead>
                  <TableHead>Pelanggan / Kasir</TableHead>
                  <TableHead className="text-center">Metode</TableHead>
                  <TableHead className="text-right">Total Transaksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {kpis.recentTransactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {tx.invoiceNumber}
                    </TableCell>
                    <TableCell>
                      <div className="text-xs font-medium">
                        {tx.customerName ?? "Pelanggan Umum"}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        Kasir: {tx.userName}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="text-[10px] uppercase font-semibold">
                        {tx.paymentMethod}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      <div className="font-bold text-sm">{formatRupiah(tx.totalAmount)}</div>
                      {tx.returnedAmount > 0 && (
                        <div className="text-[10px] text-destructive font-semibold">
                          Retur: -{formatRupiah(tx.returnedAmount)} (Net: {formatRupiah(tx.netAmount)})
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* ─── Middle Section Grid ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Top 5 Products & Recent Transactions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Top 5 Products Table */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div className="mr-5">
                <CardTitle className="text-base font-bold">
                  5 Produk Paling Laris Hari Ini
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Peringkat produk teratas berdasarkan kuantitas penjualan
                </p>
              </div>
              <Link href="/reports">
                <Button variant="ghost" size="sm" className="text-xs gap-1">
                  <span>Laporan Lengkap</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {kpis.topProducts.length === 0 ? (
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
                    {kpis.topProducts.map((p, idx) => (
                      <TableRow key={p.sku}>
                        <TableCell className="text-center font-bold text-xs text-muted-foreground">
                          {idx + 1}
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold text-sm">{p.name}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">
                            {p.sku}
                          </div>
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
        </div>

        {/* Right Column: Financial Flow & Shortcuts */}
        <div className="space-y-4">
          {/* Cash Flow Summary */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">
                Arus Kas Hari Ini
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Ringkasan pergerakan uang kas toko
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-center justify-between p-2.5 rounded-lg bg-emerald-500/10 text-xs">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
                  <ArrowUpRight className="h-4 w-4" />
                  <span>Pendapatan Kotor</span>
                </div>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  +{formatRupiah(kpis.salesToday)}
                </span>
              </div>

              {kpis.returnsToday > 0 && (
                <div className="flex flex-wrap items-center justify-between p-2.5 rounded-lg bg-amber-500/10 text-xs">
                  <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-semibold">
                    <RotateCcw className="h-4 w-4" />
                    <span>Pengembalian Retur</span>
                  </div>
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-300">
                    -{formatRupiah(kpis.returnsToday)}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between p-2.5 rounded-lg bg-red-500/10 text-xs">
                <div className="flex items-center gap-2 text-destructive font-semibold">
                  <ArrowDownLeft className="h-4 w-4" />
                  <span>Pengeluaran Toko</span>
                </div>
                <span className="font-mono font-bold text-destructive">
                  -{formatRupiah(kpis.expensesToday)}
                </span>
              </div>

              <div className="flex-wrap pt-2 border-t border-border/50 flex justify-between items-center text-sm font-bold">
                <span>Kas Bersih Hari Ini:</span>
                <span className="font-mono text-primary text-base">
                  {formatRupiah(kpis.netSalesToday - kpis.expensesToday)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Quick Nav Card */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold">Menu Cepat</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 xl:grid-cols-2 gap-2">
              <Link href="/products">
                <Button variant="outline" className="w-full justify-start text-xs gap-2 h-9">
                  <Package className="h-3.5 w-3.5" />
                  <span>Produk</span>
                </Button>
              </Link>
              <Link href="/inventory">
                <Button variant="outline" className="w-full justify-start text-xs gap-2 h-9">
                  <Boxes className="h-3.5 w-3.5" />
                  <span>Inventori</span>
                </Button>
              </Link>
              <Link href="/expenses">
                <Button variant="outline" className="w-full justify-start text-xs gap-2 h-9">
                  <Coins className="h-3.5 w-3.5" />
                  <span>Kas & Biaya</span>
                </Button>
              </Link>
              <Link href="/reports">
                <Button variant="outline" className="w-full justify-start text-xs gap-2 h-9">
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>Laporan</span>
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}