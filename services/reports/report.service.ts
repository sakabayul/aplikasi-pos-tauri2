import { ReportRepository } from "@/repositories/report/report.repository";
import { isTauriEnvironment } from "@/db/connection";
import type {
  DashboardKPIs,
  SalesReportRow,
  ProductPerformanceRow,
  CashierReportRow,
} from "@/domain/report";

export class ReportService {
  private repo: ReportRepository;

  constructor() {
    this.repo = new ReportRepository();
  }

  async getDashboardKPIs(): Promise<DashboardKPIs> {
    if (!isTauriEnvironment()) {
      return {
        salesToday: 410000,
        transactionCountToday: 18,
        returnsCountToday: 1,
        totalReturnsToday: 15000,
        grossProfitToday: 130000,
        netProfitToday: 95000,
        expensesToday: 35000,
        lowStockCount: 2,
        topProducts: [
          { name: "Indomie Goreng Original 85g", sku: "SKU-001", totalQty: 42, totalRevenue: 147000 },
          { name: "Aqua Air Mineral 600ml", sku: "SKU-002", totalQty: 35, totalRevenue: 122500 },
          { name: "Kopi Kapal Api Spesial 65g", sku: "SKU-003", totalQty: 20, totalRevenue: 90000 },
        ],
      };
    }
    return this.repo.getDashboardData();
  }

  async getSalesReport(dateFrom: string, dateTo: string): Promise<SalesReportRow[]> {
    if (!isTauriEnvironment()) {
      return [
        {
          date: new Date().toISOString().split("T")[0],
          transactionCount: 18,
          grossSales: 425000,
          totalReturns: 15000,
          netRevenue: 410000,
          totalCogs: 280000,
          grossProfit: 130000,
          expenses: 35000,
          netProfit: 95000,
        },
      ];
    }
    return this.repo.getSalesReport(dateFrom, dateTo);
  }

  async getProductPerformance(): Promise<ProductPerformanceRow[]> {
    if (!isTauriEnvironment()) {
      return [
        {
          productId: 1,
          productName: "Indomie Goreng Original 85g",
          sku: "SKU-001",
          categoryName: "Makanan",
          totalQtySold: 45,
          totalQtyReturned: 3,
          netQtySold: 42,
          totalRevenue: 147000,
          totalProfit: 29400,
          currentStock: 48,
        },
      ];
    }
    return this.repo.getProductPerformance();
  }

  async getCashierReport(dateFrom: string, dateTo: string): Promise<CashierReportRow[]> {
    if (!isTauriEnvironment()) {
      return [
        {
          cashierId: 1,
          cashierName: "Administrator",
          transactionCount: 18,
          totalSales: 425000,
          totalReturns: 15000,
          netSales: 410000,
          averageTransaction: 22777,
        },
      ];
    }
    return this.repo.getCashierReport(dateFrom, dateTo);
  }
}

export const reportService = new ReportService();