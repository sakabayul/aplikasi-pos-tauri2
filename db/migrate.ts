/**
 * Database Migration Runner.
 *
 * Manages versioned SQL migrations in sequential order.
 * Tracks applied migrations in `schema_migrations` table.
 * Idempotent: safe to run multiple times without duplicating schema.
 */

import type { DbHandle } from "./connection";

export interface Migration {
  version: number;
  name: string;
  sql: string[];
}

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: "001_initial_schema",
    sql: [
      `CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );`,
    ],
  },
  {
    version: 2,
    name: "002_users_and_auth",
    sql: [
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('admin', 'cashier')),
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );`,
      `CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);`,
      `CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);`,
    ],
  },
  {
    version: 3,
    name: "003_products_and_categories",
    sql: [
      `CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        description TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sku TEXT NOT NULL UNIQUE,
        barcode TEXT UNIQUE,
        name TEXT NOT NULL,
        description TEXT,
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        cost_price INTEGER NOT NULL DEFAULT 0,
        selling_price INTEGER NOT NULL DEFAULT 0,
        stock INTEGER NOT NULL DEFAULT 0,
        min_stock INTEGER NOT NULL DEFAULT 0,
        unit TEXT NOT NULL DEFAULT 'pcs',
        image TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );`,
      `CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);`,
      `CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);`,
      `CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);`,
      `CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);`,
    ],
  },
  {
    version: 4,
    name: "004_transactions",
    sql: [
      `CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_number TEXT NOT NULL UNIQUE,
        user_id INTEGER NOT NULL REFERENCES users(id),
        customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
        subtotal INTEGER NOT NULL DEFAULT 0,
        discount INTEGER NOT NULL DEFAULT 0,
        tax INTEGER NOT NULL DEFAULT 0,
        total_amount INTEGER NOT NULL DEFAULT 0,
        payment_method TEXT NOT NULL,
        payment_status TEXT NOT NULL DEFAULT 'completed',
        cash_received INTEGER NOT NULL DEFAULT 0,
        change_returned INTEGER NOT NULL DEFAULT 0,
        notes TEXT,
        created_at TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS transaction_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transaction_id INTEGER NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
        product_id INTEGER NOT NULL REFERENCES products(id),
        quantity INTEGER NOT NULL DEFAULT 1,
        price_at_sale INTEGER NOT NULL,
        cost_at_sale INTEGER NOT NULL DEFAULT 0,
        discount INTEGER NOT NULL DEFAULT 0,
        subtotal INTEGER NOT NULL
      );`,
      `CREATE INDEX IF NOT EXISTS idx_transactions_invoice ON transactions(invoice_number);`,
      `CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_transactions_customer ON transactions(customer_id);`,
      `CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at);`,
      `CREATE INDEX IF NOT EXISTS idx_transaction_items_transaction ON transaction_items(transaction_id);`,
      `CREATE INDEX IF NOT EXISTS idx_transaction_items_product ON transaction_items(product_id);`,
    ],
  },
  {
    version: 5,
    name: "005_inventory",
    sql: [
      `CREATE TABLE IF NOT EXISTS stock_movements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        type TEXT NOT NULL CHECK(type IN ('INITIAL', 'PURCHASE', 'SALE', 'RETURN', 'ADJUSTMENT_IN', 'ADJUSTMENT_OUT', 'DAMAGE', 'LOSS')),
        quantity INTEGER NOT NULL,
        stock_before INTEGER NOT NULL,
        stock_after INTEGER NOT NULL,
        reference_type TEXT,
        reference_id INTEGER,
        note TEXT,
        created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TEXT NOT NULL
      );`,
      `CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON stock_movements(product_id);`,
      `CREATE INDEX IF NOT EXISTS idx_stock_movements_created_at ON stock_movements(created_at);`,
      `CREATE INDEX IF NOT EXISTS idx_stock_movements_type ON stock_movements(type);`,
      `CREATE INDEX IF NOT EXISTS idx_stock_movements_reference ON stock_movements(reference_type, reference_id);`,
      `CREATE INDEX IF NOT EXISTS idx_stock_movements_created_by ON stock_movements(created_by);`
    ],
  },
  {
    version: 6,
    name: "006_customers",
    sql: [
      `CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        address TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );`,
      `CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);`,
      `CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);`,
    ],
  },
  {
    version: 7,
    name: "007_expenses_and_cash",
    sql: [
      `CREATE TABLE IF NOT EXISTS expense_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER REFERENCES expense_categories(id) ON DELETE SET NULL,
        amount INTEGER NOT NULL DEFAULT 0,
        description TEXT NOT NULL,
        created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS cash_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id),
        opening_balance INTEGER NOT NULL DEFAULT 0,
        closing_balance INTEGER,
        expected_balance INTEGER,
        difference INTEGER,
        status TEXT NOT NULL CHECK(status IN ('open', 'closed')) DEFAULT 'open',
        opened_at TEXT NOT NULL,
        closed_at TEXT
      );`,
      `CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category_id);`,
      `CREATE INDEX IF NOT EXISTS idx_expenses_created_at ON expenses(created_at);`,
      `CREATE INDEX IF NOT EXISTS idx_cash_sessions_user ON cash_sessions(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_cash_sessions_status ON cash_sessions(status);`,
    ],
  },
  {
    version: 8,
    name: "008_returns",
    sql: [
      `CREATE TABLE IF NOT EXISTS returns (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transaction_id INTEGER NOT NULL REFERENCES transactions(id),
        invoice_number TEXT NOT NULL,
        reason TEXT,
        total_amount INTEGER NOT NULL DEFAULT 0,
        created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS return_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        return_id INTEGER NOT NULL REFERENCES returns(id) ON DELETE CASCADE,
        transaction_item_id INTEGER REFERENCES transaction_items(id) ON DELETE SET NULL,
        product_id INTEGER NOT NULL REFERENCES products(id),
        quantity INTEGER NOT NULL DEFAULT 1,
        refund_amount INTEGER NOT NULL DEFAULT 0
      );`,
      `CREATE INDEX IF NOT EXISTS idx_returns_transaction ON returns(transaction_id);`,
      `CREATE INDEX IF NOT EXISTS idx_return_items_return ON return_items(return_id);`,
    ],
  },
  {
    version: 9,
    name: "009_audit_logs",
    sql: [
      `CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id INTEGER,
        metadata TEXT,
        created_at TEXT NOT NULL
      );`,
      `CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id);`,
      `CREATE INDEX IF NOT EXISTS idx_activity_logs_entity ON activity_logs(entity_type, entity_id);`,
      `CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at);`,
    ],
  },
];

interface AppliedMigrationRow {
  version: number;
  name: string;
  applied_at: string;
}

/**
 * Runs all pending migrations against the connected SQLite database.
 * Returns the list of migration names that were newly applied.
 */
export async function runMigrations(db: DbHandle): Promise<string[]> {
  // 1. Ensure schema_migrations table exists
  await db.execute(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  // 2. Fetch applied migration versions
  const appliedRows = await db.select<AppliedMigrationRow[]>(
    "SELECT version, name, applied_at FROM schema_migrations ORDER BY version ASC;"
  );
  const appliedVersions = new Set(appliedRows.map((r) => r.version));

  // 3. Filter unapplied migrations
  const pending = MIGRATIONS.filter((m) => !appliedVersions.has(m.version));
  const appliedNames: string[] = [];

  // 4. Apply in sequential order
  for (const migration of pending) {
    for (const statement of migration.sql) {
      await db.execute(statement);
    }

    const now = new Date().toISOString();
    await db.execute(
      "INSERT INTO schema_migrations (version, name, applied_at) VALUES ($1, $2, $3);",
      [migration.version, migration.name, now]
    );

    appliedNames.push(migration.name);
  }

  return appliedNames;
}
