"use client";

import * as React from "react";
import {
  FileSpreadsheet,
  TrendingUp,
  Banknote,
  Package,
  Users,
  Calendar,
  ArrowDownLeft,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";
import { LoadingState } from "@/components/feedback/loading-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { reportService } from "@/services/reports/report.service";
import type { SalesReportRow, CashierReportRow, ProductPerformanceRow } from "@/domain/report";

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ReportsPage() {
  const [activeTab, setActiveTab] = React.useState("sales");
  const [period, setPeriod] = React.useState("month");
  const [isLoading, setIsLoading] = React.useState(true);

  const [salesRows, setSalesRows] = React.useState<SalesReportRow[]>([]);
  const [productRows, setProductRows] = React.useState<ProductPerformanceRow[]>([]);
  const [cashierRows, setCashierRows] = React.useState<CashierReportRow[]>([]);

  React.useEffect(() => {
    let active = true;
    async function init() {
      try {
        const now = new Date();
        let dateFrom: string;
        const dateTo: string = now.toISOString().split("T")[0];

        if (period === "today") {
          dateFrom = dateTo;
        } else if (period === "7days") {
          const d = new Date(now);
          d.setDate(d.getDate() - 7);
          dateFrom = d.toISOString().split("T")[0];
        } else if (period === "month") {
          const d = new Date(now.getFullYear(), now.getMonth(), 1);
          dateFrom = d.toISOString().split("T")[0];
        } else {
          const d = new Date(now.getFullYear(), 0, 1);
          dateFrom = d.toISOString().split("T")[0];
        }

        const [sales, prods, cashiers] = await Promise.all([
          reportService.getSalesReport(dateFrom, dateTo),
          reportService.getProductPerformance(),
          reportService.getCashierReport(dateFrom, dateTo),
        ]);

        if (!active) return;
        setSalesRows(sales);
        setProductRows(prods);
        setCashierRows(cashiers);
      } catch (err) {
        if (!active) return;
        toast.error("Gagal memuat data laporan.");
        console.error(err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [period]);

  // Aggregates
  const totalGrossSalesPeriod = salesRows.reduce((sum, r) => sum + r.grossSales, 0);
  const totalReturnsPeriod = salesRows.reduce((sum, r) => sum + r.totalReturns, 0);
  const totalNetRevenuePeriod = salesRows.reduce((sum, r) => sum + r.netRevenue, 0);
  const totalCogsPeriod = salesRows.reduce((sum, r) => sum + r.totalCogs, 0);
  const totalGrossProfit = salesRows.reduce((sum, r) => sum + r.grossProfit, 0);
  const totalExpensesPeriod = salesRows.reduce((sum, r) => sum + r.expenses, 0);
  const totalNetProfit = salesRows.reduce((sum, r) => sum + r.netProfit, 0);
  const totalTransactionsCount = salesRows.reduce((sum, r) => sum + r.transactionCount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan & Analitik Bisnis"
        description="Pantau omzet penjualan, laba kotor, beban operasional, laba bersih, serta performa produk & kasir."
        breadcrumbs={[{ label: "Laporan" }]}
        actions={
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-45 bg-background">
                <SelectValue placeholder="Pilih Periode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Hari Ini</SelectItem>
                <SelectItem value="7days">7 Hari Terakhir</SelectItem>
                <SelectItem value="month">Bulan Ini</SelectItem>
                <SelectItem value="year">Tahun Ini</SelectItem>
              </SelectContent>
            </Select>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Omzet Penjualan
            </CardTitle>
            <Banknote className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {formatRupiah(totalNetRevenuePeriod)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Dari {totalTransactionsCount} transaksi (potongan retur: {formatRupiah(totalReturnsPeriod)})
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total HPP (Modal Barang)
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-muted-foreground">
              {formatRupiah(totalCogsPeriod)}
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
            <ArrowDownLeft className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-destructive">
              -{formatRupiah(totalExpensesPeriod)}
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
            <TrendingUp className="h-4 w-4 text-primary" />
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

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-4 w-full sm:w-150">
          <TabsTrigger value="sales" className="text-xs">Penjualan Harian</TabsTrigger>
          <TabsTrigger value="profit" className="text-xs">Laba Rugi</TabsTrigger>
          <TabsTrigger value="products" className="text-xs">Performa Produk</TabsTrigger>
          <TabsTrigger value="cashiers" className="text-xs">Kinerja Kasir</TabsTrigger>
        </TabsList>

        {/* ─── TAB 1: SALES BREAKDOWN ──────────────────────────────────── */}
        <TabsContent value="sales" className="space-y-4">
          <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
            {isLoading ? (
              <LoadingState message="Memuat laporan penjualan..." />
            ) : salesRows.length === 0 ? (
              <EmptyState
                icon={FileSpreadsheet}
                title="Tidak ada transaksi pada periode ini"
                description="Ubah filter rentang tanggal di pojok kanan atas untuk melihat data periode lain."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead>Tanggal</TableHead>
                    <TableHead className="text-center">Transaksi</TableHead>
                    <TableHead className="text-right">Penjualan Kotor</TableHead>
                    <TableHead className="text-right">Retur</TableHead>
                    <TableHead className="text-right">Pendapatan Bersih</TableHead>
                    <TableHead className="text-right">HPP Bersih</TableHead>
                    <TableHead className="text-right">Laba Kotor</TableHead>
                    <TableHead className="text-right">Pengeluaran</TableHead>
                    <TableHead className="text-right">Laba Bersih</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salesRows.map((r) => (
                    <TableRow key={r.date}>
                      <TableCell className="font-mono text-xs font-semibold">
                        {new Date(r.date).toLocaleDateString("id-ID", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell className="text-center font-bold text-xs">
                        {r.transactionCount}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">
                        {formatRupiah(r.grossSales)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-destructive">
                        {r.totalReturns > 0 ? `-${formatRupiah(r.totalReturns)}` : "Rp 0"}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold text-sm">
                        {formatRupiah(r.netRevenue)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">
                        {formatRupiah(r.totalCogs)}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold text-sm text-emerald-600">
                        {formatRupiah(r.grossProfit)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-destructive">
                        {r.expenses > 0 ? `-${formatRupiah(r.expenses)}` : "Rp 0"}
                      </TableCell>
                      <TableCell className="text-right font-mono font-bold text-sm text-primary">
                        {formatRupiah(r.netProfit)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>

        {/* ─── TAB 2: PROFIT & LOSS (LABA RUGI) ────────────────────────── */}
        <TabsContent value="profit" className="space-y-4">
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
                  <span>{formatRupiah(totalGrossSalesPeriod)}</span>
                </div>
                <div className="flex justify-between text-destructive hover:bg-white/10">
                  <span>   RETUR PENJUALAN</span>
                  <span>-{formatRupiah(totalReturnsPeriod)}</span>
                </div>
                <div className="flex justify-between font-bold pt-2 border-t border-dashed border-border/50 text-foreground hover:bg-white/10">
                  <span>= PENDAPATAN BERSIH (NET REVENUE)</span>
                  <span className="text-emerald-600">{formatRupiah(totalNetRevenuePeriod)}</span>
                </div>
              </div>

              {/* COGS */}
              <div className="space-y-2 pb-3 border-b border-border/40">
                <div className="flex justify-between text-muted-foreground hover:bg-white/10">
                  <span>2. HARGA POKOK PENJUALAN BERSIH (HPP / MODAL BARANG)</span>
                  <span className="text-destructive font-semibold">-{formatRupiah(totalCogsPeriod)}</span>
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
                  <span className="text-destructive font-semibold">-{formatRupiah(totalExpensesPeriod)}</span>
                </div>
              </div>

              {/* Net Profit */}
              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 flex justify-between items-center text-base font-extrabold text-primary">
                <span>LABA BERSIH BERJALAN (NET PROFIT)</span>
                <span className="text-xl">{formatRupiah(totalNetProfit)}</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── TAB 3: PRODUCT PERFORMANCE ──────────────────────────────── */}
        <TabsContent value="products" className="space-y-4">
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
        </TabsContent>

        {/* ─── TAB 4: CASHIER PERFORMANCE ──────────────────────────────── */}
        <TabsContent value="cashiers" className="space-y-4">
          <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
            {isLoading ? (
              <LoadingState message="Memuat kinerja kasir..." />
            ) : cashierRows.length === 0 ? (
              <EmptyState
                icon={Users}
                title="Belum ada data kasir"
                description="Data transaksi per kasir akan muncul setelah kasir menyelesaikan transaksi POS."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead>Nama Operator / Kasir</TableHead>
                    <TableHead className="text-center">Jumlah Transaksi</TableHead>
                    <TableHead className="text-right">Penjualan Kotor</TableHead>
                    <TableHead className="text-right">Retur Dilayani</TableHead>
                    <TableHead className="text-right">Penjualan Bersih</TableHead>
                    <TableHead className="text-right">Rata-rata Nilai Struk</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cashierRows.map((c) => (
                    <TableRow key={c.cashierId}>
                      <TableCell className="font-semibold text-sm">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                            {c.cashierName.charAt(0).toUpperCase()}
                          </div>
                          <span>{c.cashierName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-bold text-sm font-mono">
                        {c.transactionCount} Transaksi
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">
                        {formatRupiah(c.totalSales)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-destructive">
                        {c.totalReturns > 0 ? `-${formatRupiah(c.totalReturns)}` : "Rp 0"}
                      </TableCell>
                      <TableCell className="text-right font-mono font-bold text-sm text-emerald-600">
                        {formatRupiah(c.netSales)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm text-foreground">
                        {formatRupiah(c.averageTransaction)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
