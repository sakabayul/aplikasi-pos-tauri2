"use client";

import * as React from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { LoadingState } from "@/components/feedback/loading-state";
import { Button } from "@/components/ui/button";

import { useAuthStore } from "@/stores/auth.store";
import { useDashboardKPIs } from "@/hooks/use-dashboard";
import { usePosShortcut } from "@/hooks/use-pos-shortcut";

import { DashboardKPICards } from "@/components/dashboard/dashboard-kpi-cards";
import { RecentTransactionsTable } from "@/components/dashboard/recent-transactions-table";
import { TopProductsTable } from "@/components/dashboard/top-products-table";
import { CashFlowSummary } from "@/components/dashboard/cash-flow-summary";
import { QuickMenuNav } from "@/components/dashboard/quick-menu-nav";


export default function DashboardPage() {
  const session = useAuthStore((state) => state.session);
  const { kpis, isLoading } = useDashboardKPIs();

  // Custom Keyboard listener (F4)
  usePosShortcut("F4");

  // Memoize tanggal agar tidak dievaluasi ulang setiap render
  const formattedDate = React.useMemo(
    () =>
      new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    []
  );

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
        description={`Ringkasan performa penjualan dan operasional toko hari ini (${formattedDate}).`}
        breadcrumbs={[{ label: "Dashboard" }]}
        actions={
          <Link href="/pos">
            <Button size="lg" className="gap-2 font-bold shadow-md">
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>Buka POS Kasir (F4)</span>
            </Button>
          </Link>
        }
      />

      {/* 4 Top KPI Cards */}
      <DashboardKPICards kpis={kpis} />

      {/* Recent Transactions */}
      <RecentTransactionsTable transactions={kpis.recentTransactions} />

      {/* Grid Bagian Tengah */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <TopProductsTable products={kpis.topProducts} />
        </div>

        <div className="space-y-4">
          <CashFlowSummary
            salesToday={kpis.salesToday}
            returnsToday={kpis.returnsToday}
            expensesToday={kpis.expensesToday}
            netSalesToday={kpis.netSalesToday}
          />
          <QuickMenuNav />
        </div>
      </div>
    </div>
  );
}