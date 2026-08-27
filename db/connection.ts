/**
 * SQLite Database Connection via Tauri plugin-sql.
 *
 * Provides a singleton handle to the local `pos_toko.db` database.
 * Foreign key enforcement is automatically activated on initial connection.
 */

import Database, { type QueryResult } from "@tauri-apps/plugin-sql";
import { DB_NAME } from "@/constants/app";
// import { resetDatabase } from "@/db/reset";

export interface DbHandle {
  execute(query: string, bindValues?: unknown[]): Promise<QueryResult>;
  select<T>(query: string, bindValues?: unknown[]): Promise<T>;
  close(): Promise<boolean>;
}

let _dbInstance: DbHandle | null = null;
let _connectionPromise: Promise<DbHandle> | null = null;

/**
 * Checks if the current execution context is inside Tauri WebView.
 */
export function isTauriEnvironment(): boolean {
  return typeof window !== "undefined" && Boolean((window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__);
}

/**
 * Retrieves or initializes the singleton database handle.
 * Automatically enforces `PRAGMA foreign_keys = ON;` upon connection.
 */
export async function getDb(): Promise<DbHandle> {
  if (_dbInstance) {
    return _dbInstance;
  }

  if (_connectionPromise) {
    return _connectionPromise;
  }

  _connectionPromise = (async () => {
    try {
      // if (confirm("Apakah Anda yakin ingin menghapus SELURUH data transaksi, stok, dan produk?")) {
      //   await resetDatabase();
      //   // Sangat disarankan untuk reload window agar state di memori bersih total
      //   window.location.reload(); 
      // }
      
      // Connect using the path formatted for Tauri SQL plugin
      const db = await Database.load(`sqlite:${DB_NAME}`);
      
      // Enforce SQLite foreign keys
      await db.execute("PRAGMA foreign_keys = ON;");
      
      // Set journal mode to WAL for better concurrent reads/writes on desktop
      await db.execute("PRAGMA journal_mode = WAL;");

      _dbInstance = db;
      return db;
    } catch (error) {
      _connectionPromise = null;
      throw new Error(
        `Failed to connect to SQLite database (${DB_NAME}): ${error instanceof Error ? error.message : String(error)}`
      );
    }
  })();

  return _connectionPromise;
}

/**
 * Closes the active database connection and resets the singleton.
 */
export async function closeDb(): Promise<void> {
  if (_dbInstance) {
    await _dbInstance.close();
    _dbInstance = null;
  }
  _connectionPromise = null;
}

/**
 * Force reset of the in-memory singleton reference (useful for testing).
 */
export function resetDb(): void {
  _dbInstance = null;
  _connectionPromise = null;
}
