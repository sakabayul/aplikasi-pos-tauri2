/**
 * Database Unified Initializer.
 *
 * Single entry point called during application boot:
 * 1. Establishes SQLite connection via getDb()
 * 2. Runs pending migrations via runMigrations()
 * 3. Optionally runs seedDatabase() for development baseline
 */

import { getDb, type DbHandle } from "./connection";
import { runMigrations } from "./migrate";
import { seedDatabase } from "./seed";

export interface InitDbResult {
  success: boolean;
  migrationsApplied: string[];
  db: DbHandle;
}

export interface InitDbOptions {
  seed?: boolean;
}

/**
 * Initializes the database, executes migrations, and optionally seeds initial data.
 */
export async function initDatabase(options: InitDbOptions = { seed: true }): Promise<InitDbResult> {
  try {
    const db = await getDb();
    
    // Execute all pending migrations
    const migrationsApplied = await runMigrations(db);

    // If migrations were applied or seed requested, run seed
    if (options.seed) {
      await seedDatabase(db);
    }

    return {
      success: true,
      migrationsApplied,
      db,
    };
  } catch (error) {
    console.error("[initDatabase] Database initialization failed:", error);
    throw error;
  }
}
