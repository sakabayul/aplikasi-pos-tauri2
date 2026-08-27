import { BaseRepository } from "../base.repository";
import type { DashboardKPIs, TopProduct, RecentTransactionSummary } from "@/domain/dashboard/types";

interface RowTodaySales {
  sales_today: number;
  tx_count: number;
}

interface RowReturnsToday {
  returns_today: number;
}

interface RowHppToday {
  gross_hpp: number;
  returned_hpp: number;
}

interface RowExpensesToday {
  expenses_today: number;
}

interface RowLowStock {
  low_stock_count: number;
}

interface RowTopProduct {
  sku: string;
  name: string;
  total_qty: number;
  total_revenue: number;
}

interface RowRecentTx {
  id: number;
  invoice_number: string;
  customer_name: string | null;
  user_name: string;
  total_amount: number;
  returned_amount: number;
  payment_method: string;
  created_at: string;
}

export class DashboardRepository extends BaseRepository {
  async getDashboardData(): Promise<DashboardKPIs> {
    // 1. Tentukan Awal Hari Ini (00:00:00.000 WIB lokal)
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // 2. Tentukan Akhir Hari Ini (23:59:59.999 WIB lokal)
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    // 3. Konversi ke ISO String UTC murni (otomatis dikurangi 7 jam ke UTC)
    const dateFromISO = startOfToday.toISOString(); 
    // Hasil untuk 27 Ags WIB: "2026-08-26T17:00:00.000Z"

    const dateToISO = endOfToday.toISOString();     
    // Hasil untuk 27 Ags WIB: "2026-08-27T16:59:59.999Z"

    // 1. Total Omzet Kotor & Jumlah Transaksi Hari Ini
    const salesRows = await this.select<RowTodaySales>(
      `SELECT 
         COALESCE(SUM(total_amount), 0) as sales_today, 
         COUNT(id) as tx_count
       FROM transactions
       WHERE payment_status = 'completed' 
         AND (
           created_at LIKE $1 || '%' 
           OR (created_at >= $2 AND created_at <= $3)
         );`,
      [startOfToday, dateFromISO, dateToISO]
    );

    // 2. Total Nominal Retur Hari Ini
    const returnRows = await this.select<RowReturnsToday>(
      `SELECT COALESCE(SUM(total_amount), 0) as returns_today
       FROM returns
       WHERE created_at LIKE $1 || '%' 
          OR (created_at >= $2 AND created_at <= $3);`,
      [startOfToday, dateFromISO, dateToISO]
    );

    // 3. HPP Penjualan dan HPP Retur Hari Ini
    const hppRows = await this.select<RowHppToday>(
      `SELECT 
        (
          SELECT COALESCE(SUM(ti.cost_at_sale * ti.quantity), 0)
          FROM transaction_items ti
          JOIN transactions t ON ti.transaction_id = t.id
          WHERE t.payment_status = 'completed' 
            AND (
              t.created_at LIKE $1 || '%' 
              OR (t.created_at >= $2 AND t.created_at <= $3)
            )
        ) as gross_hpp,
        (
          SELECT COALESCE(SUM(ti.cost_at_sale * ri.quantity), 0)
          FROM return_items ri
          JOIN transaction_items ti ON ri.transaction_item_id = ti.id
          JOIN returns r ON ri.return_id = r.id
          WHERE r.created_at LIKE $1 || '%' 
             OR (r.created_at >= $2 AND r.created_at <= $3)
        ) as returned_hpp;`,
      [startOfToday, dateFromISO, dateToISO]
    );

    // 4. Pengeluaran Operasional Hari Ini
    const expenseRows = await this.select<RowExpensesToday>(
      `SELECT COALESCE(SUM(amount), 0) as expenses_today
       FROM expenses
       WHERE created_at LIKE $1 || '%' 
          OR (created_at >= $2 AND created_at <= $3);`,
      [startOfToday, dateFromISO, dateToISO]
    );

    // 5. Total Produk Stok Menipis (Stok <= Min Stock)
    const lowStockRows = await this.select<RowLowStock>(
      `SELECT COUNT(id) as low_stock_count
       FROM products
       WHERE is_active = 1 AND stock <= min_stock;`
    );

    // 6. 5 Produk Paling Laris Hari Ini (Kuantitas Bersih Terjual = Qty - Qty Retur)
    const topProductsRows = await this.select<RowTopProduct>(
      `SELECT 
          p.sku, 
          p.name, 
          (COALESCE(SUM(ti.quantity), 0) - COALESCE(ret.qty_returned, 0)) as total_qty, 
          (COALESCE(SUM(ti.subtotal), 0) - COALESCE(ret.refund_returned, 0)) as total_revenue
       FROM transaction_items ti
       JOIN products p ON ti.product_id = p.id
       JOIN transactions t ON ti.transaction_id = t.id
       LEFT JOIN (
          SELECT ri.product_id, 
                 SUM(ri.quantity) as qty_returned, 
                 SUM(ri.refund_amount) as refund_returned
          FROM return_items ri
          JOIN returns r ON ri.return_id = r.id
          WHERE r.created_at LIKE $1 || '%' OR (r.created_at >= $2 AND r.created_at <= $3)
          GROUP BY ri.product_id
       ) ret ON ret.product_id = p.id
       WHERE t.payment_status = 'completed' 
         AND (
           t.created_at LIKE $1 || '%' 
           OR (t.created_at >= $2 AND t.created_at <= $3)
         )
       GROUP BY p.id, p.sku, p.name
       HAVING total_qty > 0
       ORDER BY total_qty DESC
       LIMIT 5;`,
      [startOfToday, dateFromISO, dateToISO]
    );

    // 7. 5 Transaksi Terakhir (Termasuk Kalkulasi Nominal Retur per Struk)
    const recentTxRows = await this.select<RowRecentTx>(
      `SELECT 
          t.id, 
          t.invoice_number, 
          c.name as customer_name, 
          u.name as user_name,
          t.total_amount, 
          COALESCE(r.total_ret, 0) as returned_amount,
          t.payment_method, 
          t.created_at
       FROM transactions t
       LEFT JOIN customers c ON t.customer_id = c.id
       LEFT JOIN users u ON t.user_id = u.id
       LEFT JOIN (
          SELECT transaction_id, SUM(total_amount) as total_ret
          FROM returns
          GROUP BY transaction_id
       ) r ON r.transaction_id = t.id
       ORDER BY t.created_at DESC
       LIMIT 5;`
    );

    // Rekap Perhitungan Keuangan Akurat
    const salesToday = Number(salesRows[0]?.sales_today ?? 0);
    const returnsToday = Number(returnRows[0]?.returns_today ?? 0);
    const netSalesToday = Math.max(0, salesToday - returnsToday);

    const grossHpp = Number(hppRows[0]?.gross_hpp ?? 0);
    const returnedHpp = Number(hppRows[0]?.returned_hpp ?? 0);
    const totalHppToday = Math.max(0, grossHpp - returnedHpp);

    const expensesToday = Number(expenseRows[0]?.expenses_today ?? 0);
    
    // Formula Laba Bersih = Omzet Bersih - HPP Bersih - Pengeluaran Toko
    const netProfitToday = netSalesToday - totalHppToday - expensesToday;

    const topProducts: TopProduct[] = topProductsRows.map((row) => ({
      sku: row.sku,
      name: row.name,
      totalQty: Number(row.total_qty),
      totalRevenue: Number(row.total_revenue),
    }));

    const recentTransactions: RecentTransactionSummary[] = recentTxRows.map((row) => ({
      id: row.id,
      invoiceNumber: row.invoice_number,
      customerName: row.customer_name,
      userName: row.user_name ?? "Kasir",
      totalAmount: Number(row.total_amount),
      returnedAmount: Number(row.returned_amount),
      netAmount: Math.max(0, Number(row.total_amount) - Number(row.returned_amount)),
      paymentMethod: row.payment_method,
      createdAt: row.created_at,
    }));

    return {
      salesToday,
      returnsToday,
      netSalesToday,
      transactionCountToday: Number(salesRows[0]?.tx_count ?? 0),
      totalHppToday,
      expensesToday,
      netProfitToday,
      lowStockCount: Number(lowStockRows[0]?.low_stock_count ?? 0),
      topProducts,
      recentTransactions,
    };
  }
}