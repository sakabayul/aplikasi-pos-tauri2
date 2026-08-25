import { BaseRepository } from "../base.repository";
import type { ID, PaginatedResult } from "@/types/common";

export interface ActivityLog {
  id: ID;
  userId: ID | null;
  userName?: string;
  action: string;
  entityType: string;
  entityId: ID | null;
  metadata: string | null;
  createdAt: string;
}

interface ActivityLogRow {
  id: number;
  user_id: number | null;
  user_name?: string;
  action: string;
  entity_type: string;
  entity_id: number | null;
  metadata: string | null;
  created_at: string;
}

function mapRowToLog(row: ActivityLogRow): ActivityLog {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name ?? (row.user_id ? `User #${row.user_id}` : "Sistem"),
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    metadata: row.metadata,
    createdAt: row.created_at,
  };
}

export class AuditRepository extends BaseRepository {
  async log(
    userId: ID | null,
    action: string,
    entityType: string,
    entityId: ID | null = null,
    metadata: Record<string, unknown> | null = null
  ): Promise<number> {
    const now = new Date().toISOString();
    const metaStr = metadata ? JSON.stringify(metadata) : null;

    const result = await this.execute(
      `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, metadata, created_at)
       VALUES ($1, $2, $3, $4, $5, $6);`,
      [userId, action, entityType, entityId, metaStr, now]
    );

    return result.lastInsertId ?? 0;
  }

  async findAll(limit: number = 100): Promise<PaginatedResult<ActivityLog>> {
    const rows = await this.select<ActivityLogRow>(
      `SELECT al.*, u.name as user_name
       FROM activity_logs al
       LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.created_at DESC
       LIMIT $1;`,
      [limit]
    );

    return {
      data: rows.map(mapRowToLog),
      total: rows.length,
      page: 1,
      pageSize: limit,
    };
  }
}
