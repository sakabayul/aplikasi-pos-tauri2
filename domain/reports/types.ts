import type { Money } from "@/types/common";

// ─── Report summary types ─────────────────────────────────────────────────────

export interface SalesReportSummary {
  /** Date range covered by this report */
  dateFrom: string;
  dateTo: string;
  totalTransactions: number;
  totalRevenue: Money;
  totalDiscount: Money;
  totalCost: Money;
  /** Revenue - Cost */
  grossProfit: Money;
}

export interface DailySalesSummary {
  date: string;
  transactionCount: number;
  revenue: Money;
  discount: Money;
  cost: Money;
  grossProfit: Money;
}

export interface TopProduct {
  productId: number;
  productName: string;
  productSku: string;
  totalQuantity: number;
  totalRevenue: Money;
}

export interface CashierPerformance {
  cashierId: number;
  cashierName: string;
  totalTransactions: number;
  totalRevenue: Money;
}

// ─── Report filter ────────────────────────────────────────────────────────────

export interface ReportFilter {
  dateFrom: string;
  dateTo: string;
  cashierId?: number;
  categoryId?: number;
}
