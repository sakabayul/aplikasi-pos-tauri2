import { BaseRepository } from "@/repositories/base.repository";
import { isTauriEnvironment } from "@/db/connection";
import type { Result } from "@/types/common";

export interface DatabaseBackupPayload {
  version: string;
  timestamp: string;
  data: {
    users?: unknown[];
    categories?: unknown[];
    products?: unknown[];
    customers?: unknown[];
    transactions?: unknown[];
    transaction_items?: unknown[];
    stock_movements?: unknown[];
    expenses?: unknown[];
    expense_categories?: unknown[];
    cash_sessions?: unknown[];
    returns?: unknown[];
    return_items?: unknown[];
    settings?: unknown[];
  };
}

class BackupRepository extends BaseRepository {
  async exportAllTables(): Promise<DatabaseBackupPayload> {
    const tables = [
      "users",
      "categories",
      "products",
      "customers",
      "transactions",
      "transaction_items",
      "stock_movements",
      "expenses",
      "expense_categories",
      "cash_sessions",
      "returns",
      "return_items",
      "settings",
    ];

    const data: Record<string, unknown[]> = {};
    for (const tbl of tables) {
      try {
        const rows = await this.select<Record<string, unknown>>(`SELECT * FROM ${tbl};`);
        data[tbl] = rows;
      } catch {
        data[tbl] = [];
      }
    }

    return {
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      data,
    };
  }

  async restoreAllTables(payload: DatabaseBackupPayload): Promise<boolean> {
    return this.withTransaction(async (db) => {
      const tables = [
        "return_items",
        "returns",
        "stock_movements",
        "transaction_items",
        "transactions",
        "expenses",
        "expense_categories",
        "cash_sessions",
        "products",
        "categories",
        "customers",
        "settings",
        "users",
      ];

      // Disable foreign keys temporarily for clean wipe & restore
      await db.execute("PRAGMA foreign_keys = OFF;");

      for (const tbl of tables) {
        await db.execute(`DELETE FROM ${tbl};`);
      }

      const d = payload.data;

      if (d.users) {
        for (const u of d.users as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO users (id, name, username, password_hash, pin_hash, role, is_active, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);`,
            [u.id, u.name, u.username, u.password_hash, u.pin_hash, u.role, u.is_active, u.created_at, u.updated_at]
          );
        }
      }

      if (d.categories) {
        for (const c of d.categories as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO categories (id, name, description, is_active, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6);`,
            [c.id, c.name, c.description, c.is_active, c.created_at, c.updated_at]
          );
        }
      }

      if (d.products) {
        for (const p of d.products as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO products (id, category_id, sku, barcode, name, description, cost_price, selling_price, stock, min_stock, unit, is_active, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14);`,
            [p.id, p.category_id, p.sku, p.barcode, p.name, p.description, p.cost_price, p.selling_price, p.stock, p.min_stock, p.unit, p.is_active, p.created_at, p.updated_at]
          );
        }
      }

      if (d.customers) {
        for (const c of d.customers as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO customers (id, name, phone, email, address, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7);`,
            [c.id, c.name, c.phone, c.email, c.address, c.created_at, c.updated_at]
          );
        }
      }

      if (d.cash_sessions) {
        for (const cs of d.cash_sessions as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO cash_sessions (id, user_id, opening_balance, closing_balance, actual_balance, status, opened_at, closed_at, notes)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);`,
            [cs.id, cs.user_id, cs.opening_balance, cs.closing_balance, cs.actual_balance, cs.status, cs.opened_at, cs.closed_at, cs.notes]
          );
        }
      }

      if (d.transactions) {
        for (const t of d.transactions as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO transactions (id, invoice_number, user_id, customer_id, subtotal, discount, tax, total_amount, payment_method, payment_status, cash_received, change_returned, notes, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14);`,
            [t.id, t.invoice_number, t.user_id, t.customer_id, t.subtotal, t.discount, t.tax, t.total_amount, t.payment_method, t.payment_status, t.cash_received, t.change_returned, t.notes, t.created_at]
          );
        }
      }

      if (d.transaction_items) {
        for (const ti of d.transaction_items as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO transaction_items (id, transaction_id, product_id, quantity, price_at_sale, cost_at_sale, discount, subtotal)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8);`,
            [ti.id, ti.transaction_id, ti.product_id, ti.quantity, ti.price_at_sale, ti.cost_at_sale, ti.discount, ti.subtotal]
          );
        }
      }

      if (d.stock_movements) {
        for (const sm of d.stock_movements as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO stock_movements (id, product_id, type, quantity, stock_before, stock_after, reference_type, reference_id, note, created_by, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11);`,
            [sm.id, sm.product_id, sm.type, sm.quantity, sm.stock_before, sm.stock_after, sm.reference_type, sm.reference_id, sm.note, sm.created_by, sm.created_at]
          );
        }
      }

      if (d.expense_categories) {
        for (const ec of d.expense_categories as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO expense_categories (id, name, description, created_at)
             VALUES ($1, $2, $3, $4);`,
            [ec.id, ec.name, ec.description, ec.created_at]
          );
        }
      }

      if (d.expenses) {
        for (const e of d.expenses as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO expenses (id, category_id, cash_session_id, created_by, amount, description, notes, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8);`,
            [e.id, e.category_id, e.cash_session_id, e.created_by, e.amount, e.description, e.notes, e.created_at]
          );
        }
      }

      if (d.returns) {
        for (const r of d.returns as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO returns (id, transaction_id, created_by, total_refund, reason, created_at)
             VALUES ($1, $2, $3, $4, $5, $6);`,
            [r.id, r.transaction_id, r.created_by, r.total_refund, r.reason, r.created_at]
          );
        }
      }

      if (d.return_items) {
        for (const ri of d.return_items as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO return_items (id, return_id, product_id, quantity, refund_amount)
             VALUES ($1, $2, $3, $4, $5);`,
            [ri.id, ri.return_id, ri.product_id, ri.quantity, ri.refund_amount]
          );
        }
      }

      if (d.settings) {
        for (const s of d.settings as Record<string, unknown>[]) {
          await db.execute(
            `INSERT INTO settings (id, "key", value, description, updated_at)
             VALUES ($1, $2, $3, $4, $5);`,
            [s.id, s.key, s.value, s.description, s.updated_at]
          );
        }
      }

      await db.execute("PRAGMA foreign_keys = ON;");
      return true;
    });
  }

  async getAllProductsRaw(): Promise<Record<string, unknown>[]> {
    return this.select<Record<string, unknown>>(`
      SELECT p.sku, p.barcode, p.name, COALESCE(c.name, 'Umum') as category,
             p.cost_price, p.selling_price, p.stock, p.min_stock, p.unit
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.name ASC;
    `);
  }

  async getAllTransactionsRaw(): Promise<Record<string, unknown>[]> {
    return this.select<Record<string, unknown>>(`
      SELECT t.invoice_number, t.created_at as datetime, u.name as cashier,
             COALESCE(c.name, 'Umum') as customer, t.subtotal, t.discount,
             t.total_amount, t.payment_method, t.payment_status
      FROM transactions t
      LEFT JOIN users u ON t.user_id = u.id
      LEFT JOIN customers c ON t.customer_id = c.id
      ORDER BY t.created_at DESC;
    `);
  }

  async getAllExpensesRaw(): Promise<Record<string, unknown>[]> {
    return this.select<Record<string, unknown>>(`
      SELECT e.created_at as datetime, COALESCE(ec.name, 'Operasional') as category,
             e.description, e.amount, u.name as created_by
      FROM expenses e
      LEFT JOIN expense_categories ec ON e.category_id = ec.id
      LEFT JOIN users u ON e.created_by = u.id
      ORDER BY e.created_at DESC;
    `);
  }
}

export class BackupService {
  private repo: BackupRepository;

  constructor() {
    this.repo = new BackupRepository();
  }

  downloadFile(content: string, filename: string, mimeType: string): void {
    if (typeof window === "undefined") return;
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async exportBackupJson(): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `pos_backup_${timestamp}.json`;

    if (!isTauriEnvironment()) {
      const mockPayload: DatabaseBackupPayload = {
        version: "1.0.0",
        timestamp: new Date().toISOString(),
        data: {
          settings: [{ key: "store_name", value: "Toko Retail Sejahtera" }],
          products: [{ sku: "SKU-001", name: "Indomie Goreng", selling_price: 3500 }],
        },
      };
      this.downloadFile(JSON.stringify(mockPayload, null, 2), filename, "application/json");
      return;
    }

    const payload = await this.repo.exportAllTables();
    this.downloadFile(JSON.stringify(payload, null, 2), filename, "application/json");
  }

  async restoreBackupJson(jsonString: string): Promise<Result<boolean>> {
    try {
      const payload = JSON.parse(jsonString) as DatabaseBackupPayload;
      if (!payload.data || typeof payload.data !== "object") {
        return { success: false, error: "Format file backup JSON tidak valid." };
      }

      if (isTauriEnvironment()) {
        await this.repo.restoreAllTables(payload);
      }

      return { success: true, data: true };
    } catch (err) {
      return {
        success: false,
        error: `Gagal me-restore database: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  async exportProductsCsv(): Promise<void> {
    const rows = isTauriEnvironment()
      ? await this.repo.getAllProductsRaw()
      : [
          { sku: "SKU-001", barcode: "899234567801", name: "Indomie Goreng 85g", category: "Makanan", cost_price: 2800, selling_price: 3500, stock: 50, min_stock: 10, unit: "pcs" },
          { sku: "SKU-002", barcode: "899234567802", name: "Aqua 600ml", category: "Minuman", cost_price: 2700, selling_price: 3500, stock: 15, min_stock: 10, unit: "botol" },
        ];

    const headers = ["SKU", "Barcode", "Nama Produk", "Kategori", "Harga Modal", "Harga Jual", "Stok", "Min Stok", "Satuan"];
    const csvLines = [headers.join(",")];

    for (const r of rows) {
      csvLines.push(
        [
          `"${r.sku ?? ""}"`,
          `"${r.barcode ?? ""}"`,
          `"${String(r.name ?? "").replace(/"/g, '""')}"`,
          `"${r.category ?? "Umum"}"`,
          r.cost_price ?? 0,
          r.selling_price ?? 0,
          r.stock ?? 0,
          r.min_stock ?? 0,
          `"${r.unit ?? "pcs"}"`,
        ].join(",")
      );
    }

    const filename = `produk_${new Date().toISOString().split("T")[0]}.csv`;
    this.downloadFile(csvLines.join("\n"), filename, "text/csv;charset=utf-8;");
  }

  async exportTransactionsCsv(dateFrom?: string, dateTo?: string): Promise<void> {
    let rows = isTauriEnvironment()
      ? await this.repo.getAllTransactionsRaw()
      : [
          {
            invoice_number: "INV-20260825-0001",
            datetime: new Date().toISOString(),
            cashier: "Admin",
            customer: "Umum",
            subtotal: 35000,
            discount: 0,
            total_amount: 35000,
            payment_method: "cash",
            payment_status: "completed",
          },
        ];

    // Filter berdasarkan rentang tanggal jika parameter diberikan
    if (dateFrom || dateTo) {
      rows = rows.filter((r) => {
        if (!r.datetime) return false;
        const rowDate = String(r.datetime).substring(0, 10); // Format YYYY-MM-DD
        if (dateFrom && rowDate < dateFrom) return false;
        if (dateTo && rowDate > dateTo) return false;
        return true;
      });
    }

    const headers = [
      "No. Invoice",
      "Waktu Transaksi",
      "Kasir",
      "Pelanggan",
      "Subtotal",
      "Diskon",
      "Total Belanja",
      "Metode Bayar",
      "Status",
    ];
    const csvLines = [headers.join(",")];

    for (const r of rows) {
      csvLines.push(
        [
          `"${r.invoice_number ?? ""}"`,
          `"${r.datetime ?? ""}"`,
          `"${r.cashier ?? ""}"`,
          `"${r.customer ?? "Umum"}"`,
          r.subtotal ?? 0,
          r.discount ?? 0,
          r.total_amount ?? 0,
          `"${r.payment_method ?? ""}"`,
          `"${r.payment_status ?? ""}"`,
        ].join(",")
      );
    }

    const filename = `transaksi_${dateFrom || "all"}_sd_${dateTo || "all"}.csv`;
    this.downloadFile(csvLines.join("\n"), filename, "text/csv;charset=utf-8;");
  }

  async exportExpensesCsv(dateFrom?: string, dateTo?: string): Promise<void> {
    let rows = isTauriEnvironment()
      ? await this.repo.getAllExpensesRaw()
      : [
          {
            datetime: new Date().toISOString(),
            category: "Operasional",
            description: "Beli kantong kresek",
            amount: 35000,
            created_by: "Admin",
          },
        ];

    // Filter berdasarkan rentang tanggal jika parameter diberikan
    if (dateFrom || dateTo) {
      rows = rows.filter((r) => {
        if (!r.datetime) return false;
        const rowDate = String(r.datetime).substring(0, 10); // Format YYYY-MM-DD
        if (dateFrom && rowDate < dateFrom) return false;
        if (dateTo && rowDate > dateTo) return false;
        return true;
      });
    }

    const headers = ["Waktu", "Kategori", "Keterangan", "Nominal", "Dicatat Oleh"];
    const csvLines = [headers.join(",")];

    for (const r of rows) {
      csvLines.push(
        [
          `"${r.datetime ?? ""}"`,
          `"${r.category ?? ""}"`,
          `"${String(r.description ?? "").replace(/"/g, '""')}"`,
          r.amount ?? 0,
          `"${r.created_by ?? ""}"`,
        ].join(",")
      );
    }

    const filename = `pengeluaran_${dateFrom || "all"}_sd_${dateTo || "all"}.csv`;
    this.downloadFile(csvLines.join("\n"), filename, "text/csv;charset=utf-8;");
  }
}

export const backupService = new BackupService();
