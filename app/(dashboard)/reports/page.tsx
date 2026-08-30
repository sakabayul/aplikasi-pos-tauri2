"use client";

import { Calendar } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";

import { useReports } from "@/hooks/use-reports";
import { ReportsKpiCards } from "@/components/reports/reports-kpi-cards";
import { SalesTabTable } from "@/components/reports/sales-tab-table";
import { ProfitLossTabCard } from "@/components/reports/profit-loss-tab-card";
import { ProductTabTable } from "@/components/reports/product-tab-table";
import { CashierTabTable } from "@/components/reports/cashier-tab-table";


export default function ReportsPage() {
  const r = useReports();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan & Analitik Bisnis"
        description="Pantau omzet penjualan, laba kotor, beban operasional, laba bersih, serta performa produk & kasir."
        breadcrumbs={[{ label: "Laporan" }]}
        actions={
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Select value={r.period} onValueChange={r.setPeriod}>
              <SelectTrigger className="w-45 bg-background" aria-label="Pilih Periode Laporan">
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

      <ReportsKpiCards
        totalNetRevenue={r.metrics.totalNetRevenue}
        totalTransactionsCount={r.metrics.totalTransactionsCount}
        totalReturns={r.metrics.totalReturns}
        totalCogs={r.metrics.totalCogs}
        totalExpenses={r.metrics.totalExpenses}
        totalNetProfit={r.metrics.totalNetProfit}
        formatRupiah={r.formatRupiah}
      />

      <Tabs value={r.activeTab} onValueChange={r.setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-4 w-full sm:w-150">
          <TabsTrigger value="sales" className="text-xs">
            Penjualan Harian
          </TabsTrigger>
          <TabsTrigger value="profit" className="text-xs">
            Laba Rugi
          </TabsTrigger>
          <TabsTrigger value="products" className="text-xs">
            Performa Produk
          </TabsTrigger>
          <TabsTrigger value="cashiers" className="text-xs">
            Kinerja Kasir
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-4">
          <SalesTabTable
            isLoading={r.isLoading}
            salesRows={r.salesRows}
            formatRupiah={r.formatRupiah}
          />
        </TabsContent>

        <TabsContent value="profit" className="space-y-4">
          <ProfitLossTabCard
            totalGrossSales={r.metrics.totalGrossSales}
            totalReturns={r.metrics.totalReturns}
            totalNetRevenue={r.metrics.totalNetRevenue}
            totalCogs={r.metrics.totalCogs}
            totalGrossProfit={r.metrics.totalGrossProfit}
            totalExpenses={r.metrics.totalExpenses}
            totalNetProfit={r.metrics.totalNetProfit}
            formatRupiah={r.formatRupiah}
          />
        </TabsContent>

        <TabsContent value="products" className="space-y-4">
          <ProductTabTable
            isLoading={r.isLoading}
            productRows={r.productRows}
            formatRupiah={r.formatRupiah}
          />
        </TabsContent>

        <TabsContent value="cashiers" className="space-y-4">
          <CashierTabTable
            isLoading={r.isLoading}
            cashierRows={r.cashierRows}
            formatRupiah={r.formatRupiah}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}