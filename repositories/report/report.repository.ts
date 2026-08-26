import { BaseRepository } from "@/repositories/base.repository";
import type {
  DashboardKPIs,
  SalesReportRow,
  ProductPerformanceRow,
  CashierReportRow,
} from "@/domain/report";

export class ReportRepository extends BaseRepository {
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
    const grossSalesToday = salesRows[0]?.total ?? 0;

    // 2. Returns today
    const returnRows = await this.select<{ count: number; total: number }>(
      `SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as total
       FROM returns
       WHERE created_at >= $1 AND created_at <= $2;`,
      [todayStart, todayEnd]
    );
    const returnsCountToday = returnRows[0]?.count ?? 0;
    const totalReturnsToday = returnRows[0]?.total ?? 0;
    const salesToday = grossSalesToday - totalReturnsToday;

    // 3. COGS today (dikurangi HPP barang yang diretur)
    const cogsRows = await this.select<{ gross_cogs: number }>(
      `SELECT COALESCE(SUM(ti.cost_at_sale * ti.quantity), 0) as gross_cogs
       FROM transaction_items ti
       JOIN transactions t ON ti.transaction_id = t.id
       WHERE t.created_at >= $1 AND t.created_at <= $2 AND t.payment_status = 'completed';`,
      [todayStart, todayEnd]
    );

    const returnedCogsRows = await this.select<{ returned_cogs: number }>(
      `SELECT COALESCE(SUM(ti.cost_at_sale * ri.quantity), 0) as returned_cogs
       FROM return_items ri
       JOIN transaction_items ti ON ri.transaction_item_id = ti.id
       JOIN returns r ON ri.return_id = r.id
       WHERE r.created_at >= $1 AND r.created_at <= $2;`,
      [todayStart, todayEnd]
    );

    const grossCogs = cogsRows[0]?.gross_cogs ?? 0;
    const returnedCogs = returnedCogsRows[0]?.returned_cogs ?? 0;
    const cogsToday = grossCogs - returnedCogs;

    const grossProfitToday = salesToday - cogsToday;

    // 4. Expenses today
    const expRows = await this.select<{ total: number }>(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM expenses
       WHERE created_at >= $1 AND created_at <= $2;`,
      [todayStart, todayEnd]
    );
    const expensesToday = expRows[0]?.total ?? 0;
    const netProfitToday = grossProfitToday - expensesToday;

    // 5. Low stock count
    const stockRows = await this.select<{ count: number }>(
      "SELECT COUNT(*) as count FROM products WHERE stock <= min_stock AND is_active = 1;"
    );
    const lowStockCount = stockRows[0]?.count ?? 0;

    // 6. Top products (net quantity sold)
    const topRows = await this.select<{ name: string; sku: string; total_qty: number; total_revenue: number }>(
      `SELECT p.name, p.sku,
              (COALESCE(SUM(ti.quantity), 0) - COALESCE(ret.qty_ret, 0)) as total_qty,
              (COALESCE(SUM(ti.subtotal), 0) - COALESCE(ret.amt_ret, 0)) as total_revenue
       FROM transaction_items ti
       JOIN products p ON ti.product_id = p.id
       JOIN transactions t ON ti.transaction_id = t.id
       LEFT JOIN (
          SELECT ri.product_id, SUM(ri.quantity) as qty_ret, SUM(ri.refund_amount) as amt_ret
          FROM return_items ri
          GROUP BY ri.product_id
       ) ret ON ret.product_id = p.id
       WHERE t.payment_status = 'completed'
       GROUP BY p.id, p.name, p.sku, ret.qty_ret, ret.amt_ret
       ORDER BY total_qty DESC
       LIMIT 5;`
    );

    return {
      salesToday,
      transactionCountToday: txCount,
      returnsCountToday,
      totalReturnsToday,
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
    const fromStr = `${dateFrom}T00:00:00.000Z`;
    const toStr = `${dateTo}T23:59:59.999Z`;

    const salesRows = await this.select<{
      day: string;
      tx_count: number;
      gross_sales: number;
      gross_cogs: number;
    }>(
      `SELECT SUBSTR(t.created_at, 1, 10) as day,
              COUNT(DISTINCT t.id) as tx_count,
              COALESCE(SUM(t.total_amount), 0) as gross_sales,
              (SELECT COALESCE(SUM(ti.cost_at_sale * ti.quantity), 0)
               FROM transaction_items ti
               JOIN transactions t2 ON ti.transaction_id = t2.id
               WHERE SUBSTR(t2.created_at, 1, 10) = SUBSTR(t.created_at, 1, 10) AND t2.payment_status = 'completed'
              ) as gross_cogs
       FROM transactions t
       WHERE t.created_at >= $1 AND t.created_at <= $2 AND t.payment_status = 'completed'
       GROUP BY SUBSTR(t.created_at, 1, 10)
       ORDER BY day DESC;`,
      [fromStr, toStr]
    );

    const returnRows = await this.select<{ day: string; ret_total: number; ret_cogs: number }>(
      `SELECT SUBSTR(r.created_at, 1, 10) as day,
              COALESCE(SUM(r.total_amount), 0) as ret_total,
              COALESCE(SUM(ti.cost_at_sale * ri.quantity), 0) as ret_cogs
       FROM returns r
       LEFT JOIN return_items ri ON ri.return_id = r.id
       LEFT JOIN transaction_items ti ON ri.transaction_item_id = ti.id
       WHERE r.created_at >= $1 AND r.created_at <= $2
       GROUP BY SUBSTR(r.created_at, 1, 10);`,
      [fromStr, toStr]
    );

    const expRows = await this.select<{ day: string; exp_total: number }>(
      `SELECT SUBSTR(created_at, 1, 10) as day, COALESCE(SUM(amount), 0) as exp_total
       FROM expenses
       WHERE created_at >= $1 AND created_at <= $2
       GROUP BY SUBSTR(created_at, 1, 10);`,
      [fromStr, toStr]
    );

    const returnMap = new Map<string, { total: number; cogs: number }>();
    for (const rr of returnRows) {
      returnMap.set(rr.day, { total: Number(rr.ret_total), cogs: Number(rr.ret_cogs) });
    }

    const expMap = new Map<string, number>();
    for (const er of expRows) {
      expMap.set(er.day, Number(er.exp_total));
    }

    return salesRows.map((r) => {
      const grossSales = Number(r.gross_sales);
      const grossCogs = Number(r.gross_cogs);
      const retData = returnMap.get(r.day) ?? { total: 0, cogs: 0 };
      const totalReturns = retData.total;
      const returnedCogs = retData.cogs;

      const netRevenue = grossSales - totalReturns;
      const netCogs = grossCogs - returnedCogs;
      const grossProfit = netRevenue - netCogs;
      const expenses = expMap.get(r.day) ?? 0;
      const netProfit = grossProfit - expenses;

      return {
        date: r.day,
        transactionCount: Number(r.tx_count),
        grossSales,
        totalReturns,
        netRevenue,
        totalCogs: netCogs,
        grossProfit,
        expenses,
        netProfit,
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
      qty_returned: number;
      gross_revenue: number;
      refund_amount: number;
      gross_cogs: number;
      returned_cogs: number;
    }>(
      `SELECT p.id, p.name, p.sku, p.stock, COALESCE(c.name, 'Umum') as cat_name,
              COALESCE(SUM(ti.quantity), 0) as qty_sold,
              COALESCE(SUM(ti.subtotal), 0) as gross_revenue,
              COALESCE(SUM(ti.cost_at_sale * ti.quantity), 0) as gross_cogs,
              COALESCE(ret.qty_returned, 0) as qty_returned,
              COALESCE(ret.refund_amount, 0) as refund_amount,
              COALESCE(ret.returned_cogs, 0) as returned_cogs
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN transaction_items ti ON ti.product_id = p.id
       LEFT JOIN transactions t ON ti.transaction_id = t.id AND t.payment_status = 'completed'
       LEFT JOIN (
          SELECT ri.product_id,
                 SUM(ri.quantity) as qty_returned,
                 SUM(ri.refund_amount) as refund_amount,
                 SUM(ti2.cost_at_sale * ri.quantity) as returned_cogs
          FROM return_items ri
          JOIN transaction_items ti2 ON ri.transaction_item_id = ti2.id
          GROUP BY ri.product_id
       ) ret ON ret.product_id = p.id
       WHERE p.is_active = 1
       GROUP BY p.id, p.name, p.sku, p.stock, c.name, ret.qty_returned, ret.refund_amount, ret.returned_cogs
       ORDER BY qty_sold DESC;`
    );

    return rows.map((r) => {
      const grossRevenue = Number(r.gross_revenue);
      const refundAmount = Number(r.refund_amount);
      const netRevenue = grossRevenue - refundAmount;

      const grossCogs = Number(r.gross_cogs);
      const returnedCogs = Number(r.returned_cogs);
      const netCogs = grossCogs - returnedCogs;

      const qtySold = Number(r.qty_sold);
      const qtyReturned = Number(r.qty_returned);

      return {
        productId: r.id,
        productName: r.name,
        sku: r.sku,
        categoryName: r.cat_name,
        totalQtySold: qtySold,
        totalQtyReturned: qtyReturned,
        netQtySold: qtySold - qtyReturned,
        totalRevenue: netRevenue,
        totalProfit: netRevenue - netCogs,
        currentStock: r.stock,
      };
    });
  }

  async getCashierReport(dateFrom: string, dateTo: string): Promise<CashierReportRow[]> {
    const fromStr = `${dateFrom}T00:00:00.000Z`;
    const toStr = `${dateTo}T23:59:59.999Z`;

    const rows = await this.select<{
      user_id: number;
      user_name: string;
      tx_count: number;
      gross_sales: number;
      returns_val: number;
    }>(
      `SELECT u.id as user_id, u.name as user_name,
              COUNT(DISTINCT t.id) as tx_count,
              COALESCE(SUM(t.total_amount), 0) as gross_sales,
              (SELECT COALESCE(SUM(r.total_amount), 0)
               FROM returns r
               WHERE r.created_by = u.id AND r.created_at >= $1 AND r.created_at <= $2
              ) as returns_val
       FROM users u
       JOIN transactions t ON t.user_id = u.id
       WHERE t.created_at >= $1 AND t.created_at <= $2 AND t.payment_status = 'completed'
       GROUP BY u.id, u.name
       ORDER BY gross_sales DESC;`,
      [fromStr, toStr]
    );

    return rows.map((r) => {
      const count = Number(r.tx_count);
      const gross = Number(r.gross_sales);
      const ret = Number(r.returns_val);
      const net = gross - ret;

      return {
        cashierId: r.user_id,
        cashierName: r.user_name,
        transactionCount: count,
        totalSales: gross,
        totalReturns: ret,
        netSales: net,
        averageTransaction: count > 0 ? Math.round(net / count) : 0,
      };
    });
  }
}