import type { Money } from "@/types/common";

export interface TopProduct {
  sku: string;
  name: string;
  totalQty: number;
  totalRevenue: Money;
}

export interface RecentTransactionSummary {
  id: number;
  invoiceNumber: string;
  customerName: string | null;
  userName: string;
  totalAmount: Money;
  returnedAmount: Money;
  netAmount: Money;
  paymentMethod: string;
  createdAt: string;
}

export interface DashboardKPIs {
  salesToday: Money;            // Total Gross Revenue (Omzet Kotor Awal Struk)
  returnsToday: Money;          // Total Pengembalian Retur Hari Ini
  netSalesToday: Money;         // Total Omzet Bersih (Gross Sales - Returns)
  transactionCountToday: number;// Total Transaksi Penjualan Hari Ini
  totalHppToday: Money;         // Total HPP Bersih (HPP Penjualan - HPP Item Retur)
  expensesToday: Money;         // Total Biaya Operasional Hari Ini
  netProfitToday: Money;        // Estimasi Laba Bersih (Net Sales - Total HPP - Expenses)
  lowStockCount: number;        // Jumlah Produk dengan Stok <= Min Stock
  topProducts: TopProduct[];    // 5 Produk Terlaris Hari Ini (Berdasarkan Qty Bersih)
  recentTransactions: RecentTransactionSummary[]; // 5 Transaksi Penjualan Terbaru
}