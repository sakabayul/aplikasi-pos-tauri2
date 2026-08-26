import { DashboardRepository } from "@/repositories/dashboard/dashboard.repository";
import { isTauriEnvironment } from "@/db/connection";
import type { DashboardKPIs } from "@/domain/dashboard/types";

const MOCK_DASHBOARD_DATA: DashboardKPIs = {
  salesToday: 500000,
  returnsToday: 50000,
  netSalesToday: 450000,
  transactionCountToday: 15,
  totalHppToday: 280000,
  expensesToday: 40000,
  netProfitToday: 130000,
  lowStockCount: 4,
  topProducts: [
    { sku: "SKU-001", name: "Indomie Goreng Original 85g", totalQty: 30, totalRevenue: 105000 },
    { sku: "SKU-002", name: "Minyak Goreng Bimoli 1L", totalQty: 12, totalRevenue: 228000 },
  ],
  recentTransactions: [
    {
      id: 1,
      invoiceNumber: "INV-20260826-0001",
      customerName: "Pelanggan Umum",
      userName: "Administrator",
      totalAmount: 50000,
      returnedAmount: 10000,
      netAmount: 40000,
      paymentMethod: "cash",
      createdAt: new Date().toISOString(),
    },
  ],
};

export class DashboardService {
  private repo: DashboardRepository;

  constructor() {
    this.repo = new DashboardRepository();
  }

  async getDashboardKPIs(): Promise<DashboardKPIs> {
    if (!isTauriEnvironment()) {
      return MOCK_DASHBOARD_DATA;
    }
    return this.repo.getDashboardData();
  }
}

export const dashboardService = new DashboardService();