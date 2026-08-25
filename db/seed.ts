/**
 * Development Seed Data.
 *
 * Populates the SQLite database with essential baseline data:
 * - Default Admin and Cashier accounts
 * - Default Product Categories
 * - Sample retail products with SKUs and Barcodes
 * - Default Expense Categories
 * - Baseline Store & Printer settings
 *
 * Safe to execute multiple times (uses INSERT OR IGNORE / checks existence).
 */

import type { DbHandle } from "./connection";

export async function seedDatabase(db: DbHandle): Promise<void> {
  const now = new Date().toISOString();

  // 1. Seed Users (Default admin and cashier)
  // Note: Plain passwords are for initial local development setup
  const existingUsers = await db.select<{ count: number }[]>(
    "SELECT COUNT(*) as count FROM users;"
  );

  if (!existingUsers[0] || existingUsers[0].count === 0) {
    await db.execute(
      `INSERT INTO users (name, username, password_hash, role, is_active, created_at, updated_at) VALUES
       ('Administrator', 'admin', 'admin123', 'admin', 1, $1, $1),
       ('Kasir Toko', 'kasir', 'kasir123', 'cashier', 1, $1, $1);`,
      [now]
    );
  }

  // 2. Seed Product Categories
  const existingCategories = await db.select<{ count: number }[]>(
    "SELECT COUNT(*) as count FROM categories;"
  );

  if (!existingCategories[0] || existingCategories[0].count === 0) {
    await db.execute(
      `INSERT INTO categories (name, description, created_at, updated_at) VALUES
       ('Makanan', 'Produk makanan pokok dan instan', $1, $1),
       ('Minuman', 'Minuman ringan, air mineral, teh, kopi', $1, $1),
       ('Sembako', 'Sembilan bahan pokok rumah tangga', $1, $1),
       ('Snack & Cemilan', 'Makanan ringan dan biskuit', $1, $1),
       ('Perawatan & Kebersihan', 'Sabun, sampo, deterjen pembersih', $1, $1);`,
      [now]
    );
  }

  // 3. Seed Sample Products
  const existingProducts = await db.select<{ count: number }[]>(
    "SELECT COUNT(*) as count FROM products;"
  );

  if (!existingProducts[0] || existingProducts[0].count === 0) {
    // Category 1: Makanan, 2: Minuman, 3: Sembako, 4: Snack, 5: Perawatan
    await db.execute(
      `INSERT INTO products (sku, barcode, name, description, category_id, cost_price, selling_price, stock, min_stock, unit, image, is_active, created_at, updated_at) VALUES
       ('SKU-001', '899123456001', 'Indomie Goreng Original 85g', 'Mie instan goreng', 1, 2800, 3500, 120, 20, 'pcs', NULL, 1, $1, $1),
       ('SKU-002', '899123456002', 'Indomie Kuah Ayam Bawang 75g', 'Mie instan kuah', 1, 2700, 3500, 100, 20, 'pcs', NULL, 1, $1, $1),
       ('SKU-003', '899123456003', 'Aqua Air Mineral 600ml', 'Air mineral botol sedang', 2, 2500, 4000, 80, 15, 'botol', NULL, 1, $1, $1),
       ('SKU-004', '899123456004', 'Teh Pucuk Harum 350ml', 'Minuman teh melati', 2, 2800, 4000, 60, 15, 'botol', NULL, 1, $1, $1),
       ('SKU-005', '899123456005', 'Beras Ramos Super 5kg', 'Beras putih kualitas premium', 3, 65000, 75000, 30, 5, 'karung', NULL, 1, $1, $1),
       ('SKU-006', '899123456006', 'Minyak Goreng Bimoli 2L', 'Minyak goreng kelapa sawit', 3, 32000, 38000, 40, 10, 'pouch', NULL, 1, $1, $1),
       ('SKU-007', '899123456007', 'Gula Pasir Gulaku 1kg', 'Gula pasir tebu premium', 3, 14500, 18000, 50, 10, 'kg', NULL, 1, $1, $1),
       ('SKU-008', '899123456008', 'Chitato Sapi Panggang 68g', 'Keripik kentang rasa sapi panggang', 4, 9000, 12000, 45, 10, 'bungkus', NULL, 1, $1, $1),
       ('SKU-009', '899123456009', 'Oreo Vanilla 133g', 'Biskuit sandwich krim vanila', 4, 7500, 10500, 50, 10, 'bungkus', NULL, 1, $1, $1),
       ('SKU-010', '899123456010', 'Sabun Mandi Lifebuoy Total 10 85g', 'Sabun batang anti bakteri', 5, 3500, 5000, 70, 15, 'pcs', NULL, 1, $1, $1),
       ('SKU-011', '899123456011', 'Shampoo Sunsilk Black Shine 160ml', 'Sampo rambut hitam berkilau', 5, 18000, 24000, 25, 5, 'botol', NULL, 1, $1, $1);`,
      [now]
    );
  }

  // 4. Seed Expense Categories
  const existingExpenseCats = await db.select<{ count: number }[]>(
    "SELECT COUNT(*) as count FROM expense_categories;"
  );

  if (!existingExpenseCats[0] || existingExpenseCats[0].count === 0) {
    await db.execute(
      `INSERT INTO expense_categories (name, created_at) VALUES
       ('Operasional Toko', $1),
       ('Pembelian Stok Barang', $1),
       ('Gaji Karyawan', $1),
       ('Listrik, Air & Internet', $1),
       ('Perawatan & Kebersihan Toko', $1),
       ('Lain-lain', $1);`,
      [now]
    );
  }

  // 5. Seed Default Settings
  const defaultSettings = [
    { key: "store_name", value: "Toko Retail Sejahtera" },
    { key: "store_address", value: "Jl. Merdeka No. 123, Jakarta" },
    { key: "store_phone", value: "0812-3456-7890" },
    { key: "store_email", value: "info@tokosejahtera.com" },
    { key: "receipt_footer", value: "Terima kasih atas kunjungan Anda!" },
    { key: "printer_paper_width", value: "58" },
    { key: "printer_auto_print", value: "false" },
  ];

  for (const s of defaultSettings) {
    await db.execute(
      `INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES ($1, $2, $3);`,
      [s.key, s.value, now]
    );
  }
}
