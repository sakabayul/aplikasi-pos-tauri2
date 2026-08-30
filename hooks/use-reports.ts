import * as React from "react";
import { toast } from "sonner";
import { reportService } from "@/services/reports/report.service";
import type { SalesReportRow, CashierReportRow, ProductPerformanceRow } from "@/domain/report";
import { formatRupiah } from "@/lib/utils";


export function useReports() {
  const [activeTab, setActiveTab] = React.useState("sales");
  const [period, setPeriod] = React.useState("month");
  const [isLoading, setIsLoading] = React.useState(true);

  const [salesRows, setSalesRows] = React.useState<SalesReportRow[]>([]);
  const [productRows, setProductRows] = React.useState<ProductPerformanceRow[]>([]);
  const [cashierRows, setCashierRows] = React.useState<CashierReportRow[]>([]);

  React.useEffect(() => {
    let active = true;

    async function init() {
      setIsLoading(true);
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

  // Aggregates Memoized
  const metrics = React.useMemo(() => {
    return salesRows.reduce(
      (acc, r) => {
        acc.totalGrossSales += r.grossSales;
        acc.totalReturns += r.totalReturns;
        acc.totalNetRevenue += r.netRevenue;
        acc.totalCogs += r.totalCogs;
        acc.totalGrossProfit += r.grossProfit;
        acc.totalExpenses += r.expenses;
        acc.totalNetProfit += r.netProfit;
        acc.totalTransactionsCount += r.transactionCount;
        return acc;
      },
      {
        totalGrossSales: 0,
        totalReturns: 0,
        totalNetRevenue: 0,
        totalCogs: 0,
        totalGrossProfit: 0,
        totalExpenses: 0,
        totalNetProfit: 0,
        totalTransactionsCount: 0,
      }
    );
  }, [salesRows]);

  return {
    activeTab,
    setActiveTab,
    period,
    setPeriod,
    isLoading,
    salesRows,
    productRows,
    cashierRows,
    metrics,
    formatRupiah,
  };
}