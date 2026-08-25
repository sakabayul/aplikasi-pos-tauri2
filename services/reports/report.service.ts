import { BaseRepository } from "@/repositories/base.repository";
import { isTauriEnvironment } from "@/db/connection";
import type { Money } from "@/types/common";

export interface DashboardKPIs {
  salesToday: Money;
  transactionCountToday: number;
  grossProfitToday: Money;
  netProfitToday: Money;
  expensesToday: Money;
  lowStockCount: number;
  topProducts: { name: string; sku: string; totalQty: number; totalRevenue: Money }[];
}

export interface SalesReportRow {
  date: string;
  transactionCount: number;
  totalRevenue: Money;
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
  totalRevenue: Money;
  totalProfit: Money;
  currentStock: number;
}

export interface CashierReportRow {
  cashierId: number;
  cashierName: string;
  transactionCount: number;
  totalSales: Money;
  averageTransaction: Money;
}

class ReportRepository extends BaseRepository {
  async getDashboardData(): Promise<DashboardKPIs> {
    const today = new Date().toISOString().split("T")[0];
    const todayStart = `${today}T00:00:00.000Z`;
    const todayEnd = `${today}T23:59:59.999Z`;

    // 1. Sales & Transaction count today
    const salesRows = await this.select<{ count: number; total: number }>(
      `SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as total
       FROM transactions
       WHERE created_at >= $1 AND created_at <= $2 AND payment_status = 'completed';`,
      [todayStart, todayEnd]
    );
    const txCount = salesRows[0]?.count ?? 0;
    const salesToday = salesRows[0]?.total ?? 0;

    // 2. COGS today
    const cogsRows = await this.select<{ total_cogs: number }>(
      `SELECT COALESCE(SUM(ti.cost_at_sale * ti.quantity), 0) as total_cogs
       FROM transaction_items ti
       JOIN transactions t ON ti.transaction_id = t.id
       WHERE t.created_at >= $1 AND t.created_at <= $2 AND t.payment_status = 'completed';`,
      [todayStart, todayEnd]
    );
    const cogsToday = cogsRows[0]?.total_cogs ?? 0;
    const grossProfitToday = salesToday - cogsToday;

    // 3. Expenses today
    const expRows = await this.select<{ total: number }>(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM expenses
       WHERE created_at >= $1 AND created_at <= $2;`,
      [todayStart, todayEnd]
    );
    const expensesToday = expRows[0]?.total ?? 0;
    const netProfitToday = grossProfitToday - expensesToday;

    // 4. Low stock count
    const stockRows = await this.select<{ count: number }>(
      "SELECT COUNT(*) as count FROM products WHERE stock <= min_stock AND is_active = 1;"
    );
    const lowStockCount = stockRows[0]?.count ?? 0;

    // 5. Top products
    const topRows = await this.select<{ name: string; sku: string; total_qty: number; total_revenue: number }>(
      `SELECT p.name, p.sku, SUM(ti.quantity) as total_qty, SUM(ti.subtotal) as total_revenue
       FROM transaction_items ti
       JOIN products p ON ti.product_id = p.id
       JOIN transactions t ON ti.transaction_id = t.id
       WHERE t.payment_status = 'completed'
       GROUP BY p.id, p.name, p.sku
       ORDER BY total_qty DESC
       LIMIT 5;`
    );

    return {
      salesToday,
      transactionCountToday: txCount,
      grossProfitToday,
      netProfitToday,
      expensesToday,
      lowStockCount,
      topProducts: topRows.map((r) => ({
        name: r.name,
        sku: r.sku,
        totalQty: Number(r.total_qty),
        totalRevenue: Number(r.total_revenue),
      })),
    };
  }

  async getSalesReport(dateFrom: string, dateTo: string): Promise<SalesReportRow[]> {
    const rows = await this.select<{
      day: string;
      tx_count: number;
      revenue: number;
      cogs: number;
    }>(
      `SELECT SUBSTR(t.created_at, 1, 10) as day,
              COUNT(DISTINCT t.id) as tx_count,
              SUM(t.total_amount) as revenue,
              (SELECT COALESCE(SUM(ti.cost_at_sale * ti.quantity), 0)
               FROM transaction_items ti
               JOIN transactions t2 ON ti.transaction_id = t2.id
               WHERE SUBSTR(t2.created_at, 1, 10) = SUBSTR(t.created_at, 1, 10) AND t2.payment_status = 'completed'
              ) as cogs
       FROM transactions t
       WHERE t.created_at >= $1 AND t.created_at <= $2 AND t.payment_status = 'completed'
       GROUP BY SUBSTR(t.created_at, 1, 10)
       ORDER BY day DESC;`,
      [`${dateFrom}T00:00:00.000Z`, `${dateTo}T23:59:59.999Z`]
    );

    const expRows = await this.select<{ day: string; exp_total: number }>(
      `SELECT SUBSTR(created_at, 1, 10) as day, SUM(amount) as exp_total
       FROM expenses
       WHERE created_at >= $1 AND created_at <= $2
       GROUP BY SUBSTR(created_at, 1, 10);`,
      [`${dateFrom}T00:00:00.000Z`, `${dateTo}T23:59:59.999Z`]
    );

    const expMap = new Map<string, number>();
    for (const er of expRows) {
      expMap.set(er.day, Number(er.exp_total));
    }

    return rows.map((r) => {
      const revenue = Number(r.revenue);
      const cogs = Number(r.cogs);
      const gross = revenue - cogs;
      const expenses = expMap.get(r.day) ?? 0;
      const net = gross - expenses;

      return {
        date: r.day,
        transactionCount: Number(r.tx_count),
        totalRevenue: revenue,
        totalCogs: cogs,
        grossProfit: gross,
        expenses,
        netProfit: net,
      };
    });
  }

  async getProductPerformance(): Promise<ProductPerformanceRow[]> {
    const rows = await this.select<{
      id: number;
      name: string;
      sku: string;
      cat_name: string;
      stock: number;
      qty_sold: number;
      revenue: number;
      cogs: number;
    }>(
      `SELECT p.id, p.name, p.sku, p.stock, COALESCE(c.name, 'Umum') as cat_name,
              COALESCE(SUM(ti.quantity), 0) as qty_sold,
              COALESCE(SUM(ti.subtotal), 0) as revenue,
              COALESCE(SUM(ti.cost_at_sale * ti.quantity), 0) as cogs
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN transaction_items ti ON ti.product_id = p.id
       LEFT JOIN transactions t ON ti.transaction_id = t.id AND t.payment_status = 'completed'
       WHERE p.is_active = 1
       GROUP BY p.id, p.name, p.sku, p.stock, c.name
       ORDER BY qty_sold DESC;`
    );

    return rows.map((r) => {
      const revenue = Number(r.revenue);
      const cogs = Number(r.cogs);
      return {
        productId: r.id,
        productName: r.name,
        sku: r.sku,
        categoryName: r.cat_name,
        totalQtySold: Number(r.qty_sold),
        totalRevenue: revenue,
        totalProfit: revenue - cogs,
        currentStock: r.stock,
      };
    });
  }

  async getCashierReport(dateFrom: string, dateTo: string): Promise<CashierReportRow[]> {
    const rows = await this.select<{
      user_id: number;
      user_name: string;
      tx_count: number;
      sales: number;
    }>(
      `SELECT u.id as user_id, u.name as user_name,
              COUNT(t.id) as tx_count,
              COALESCE(SUM(t.total_amount), 0) as sales
       FROM users u
       JOIN transactions t ON t.user_id = u.id
       WHERE t.created_at >= $1 AND t.created_at <= $2 AND t.payment_status = 'completed'
       GROUP BY u.id, u.name
       ORDER BY sales DESC;`,
      [`${dateFrom}T00:00:00.000Z`, `${dateTo}T23:59:59.999Z`]
    );

    return rows.map((r) => {
      const count = Number(r.tx_count);
      const sales = Number(r.sales);
      return {
        cashierId: r.user_id,
        cashierName: r.user_name,
        transactionCount: count,
        totalSales: sales,
        averageTransaction: count > 0 ? Math.round(sales / count) : 0,
      };
    });
  }
}

export class ReportService {
  private repo: ReportRepository;

  constructor() {
    this.repo = new ReportRepository();
  }

  async getDashboardKPIs(): Promise<DashboardKPIs> {
    if (!isTauriEnvironment()) {
      return {
        salesToday: 425000,
        transactionCountToday: 18,
        grossProfitToday: 135000,
        netProfitToday: 100000,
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
          totalRevenue: 425000,
          totalCogs: 290000,
          grossProfit: 135000,
          expenses: 35000,
          netProfit: 100000,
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
          totalQtySold: 42,
          totalRevenue: 147000,
          totalProfit: 29400,
          currentStock: 48,
        },
        {
          productId: 2,
          productName: "Aqua Air Mineral 600ml",
          sku: "SKU-002",
          categoryName: "Minuman",
          totalQtySold: 35,
          totalRevenue: 122500,
          totalProfit: 28000,
          currentStock: 12,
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
          averageTransaction: 23611,
        },
      ];
    }
    return this.repo.getCashierReport(dateFrom, dateTo);
  }
}

export const reportService = new ReportService();
