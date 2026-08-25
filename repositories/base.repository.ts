/**
 * Base Repository Foundation.
 *
 * Provides shared database access utilities and transaction execution
 * for all infrastructure repositories.
 */

import { getDb, type DbHandle } from "@/db/connection";
import type { QueryResult } from "@tauri-apps/plugin-sql";

export abstract class BaseRepository {
  protected async getDb(): Promise<DbHandle> {
    return getDb();
  }

  /**
   * Executes a callback within a SQLite transaction.
   * Automatically commits on success or rolls back on error.
   */
  async withTransaction<T>(callback: (db: DbHandle) => Promise<T>): Promise<T> {
    const db = await this.getDb();
    await db.execute("BEGIN TRANSACTION;");
    try {
      const result = await callback(db);
      await db.execute("COMMIT;");
      return result;
    } catch (error) {
      await db.execute("ROLLBACK;");
      throw error;
    }
  }

  /**
   * Convenience wrapper for SELECT queries.
   */
  protected async select<T>(query: string, params: unknown[] = []): Promise<T[]> {
    const db = await this.getDb();
    return db.select<T[]>(query, params);
  }

  /**
   * Convenience wrapper for INSERT / UPDATE / DELETE queries.
   */
  protected async execute(query: string, params: unknown[] = []): Promise<QueryResult> {
    const db = await this.getDb();
    return db.execute(query, params);
  }
}
