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
   * Executes a sequence of database operations.
   *
   * tauri-plugin-sql exposes a connection pool, so separate execute calls
   * cannot safely share a manually opened transaction. Each statement is
   * therefore committed by SQLite independently.
   */
  async withTransaction<T>(callback: (db: DbHandle) => Promise<T>): Promise<T> {
    const db = await this.getDb();
    return callback(db);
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
