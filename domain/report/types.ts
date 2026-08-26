import type { Money } from "@/types/common";

export interface DashboardKPIs {
  salesToday: Money;
  transactionCountToday: number;
  returnsCountToday: number;
  totalReturnsToday: Money;
  grossProfitToday: Money;
  netProfitToday: Money;
  expensesToday: Money;
  lowStockCount: number;
  topProducts: { name: string; sku: string; totalQty: number; totalRevenue: Money }[];
}

export interface SalesReportRow {
  date: string;
  transactionCount: number;
  grossSales: Money;
  totalReturns: Money;
  netRevenue: Money;
  totalCogs: Money;
  grossProfit: Money;
  expenses: Money;
  netProfit: Money;
}

export interface ProductPerformanceRow {
  productId: number;
  productName: string;
  sku: string;
  categoryName: string;
  totalQtySold: number;
  totalQtyReturned: number;
  netQtySold: number;
  totalRevenue: Money;
  totalProfit: Money;
  currentStock: number;
}

export interface CashierReportRow {
  cashierId: number;
  cashierName: string;
  transactionCount: number;
  totalSales: Money;
  totalReturns: Money;
  netSales: Money;
  averageTransaction: Money;
}