import { BaseRepository } from "../base.repository";

interface SettingRow {
  key: string;
  value: string;
  updated_at: string;
}

export class SettingsRepository extends BaseRepository {
  async get(key: string): Promise<string | null> {
    const rows = await this.select<SettingRow>(
      "SELECT * FROM settings WHERE key = $1 LIMIT 1;",
      [key]
    );
    return rows[0]?.value ?? null;
  }

  async getAll(): Promise<Record<string, string>> {
    const rows = await this.select<SettingRow>("SELECT * FROM settings;");
    const result: Record<string, string> = {};
    for (const row of rows) {
      result[row.key] = row.value;
    }
    return result;
  }

  async set(key: string, value: string): Promise<boolean> {
    const now = new Date().toISOString();
    const result = await this.execute(
      `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, $3)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at;`,
      [key, value, now]
    );
    return result.rowsAffected > 0;
  }

  async setMany(settings: Record<string, string>): Promise<void> {
    const now = new Date().toISOString();
    await this.withTransaction(async (db) => {
      for (const [key, value] of Object.entries(settings)) {
        await db.execute(
          `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, $3)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at;`,
          [key, value, now]
        );
      }
    });
  }
}
