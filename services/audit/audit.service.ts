import { AuditRepository, type ActivityLog } from "@/repositories/audit/audit.repository";
import { isTauriEnvironment } from "@/db/connection";
import type { ID, PaginatedResult } from "@/types/common";

const MOCK_AUDIT_LOGS: ActivityLog[] = [
  {
    id: 1,
    userId: 1,
    userName: "Administrator",
    action: "SYSTEM_INITIALIZED",
    entityType: "system",
    entityId: null,
    metadata: JSON.stringify({ message: "Inisialisasi sistem berhasil" }),
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    userId: 1,
    userName: "Administrator",
    action: "AUTH_LOGIN",
    entityType: "auth",
    entityId: 1,
    metadata: JSON.stringify({ role: "admin" }),
    createdAt: new Date().toISOString(),
  },
];

export class AuditService {
  private repo: AuditRepository;

  constructor() {
    this.repo = new AuditRepository();
  }

  async log(
    userId: ID | null,
    action: string,
    entityType: string,
    entityId: ID | null = null,
    metadata: Record<string, unknown> | null = null
  ): Promise<void> {
    try {
      if (isTauriEnvironment()) {
        await this.repo.log(userId, action, entityType, entityId, metadata);
        return;
      }

      MOCK_AUDIT_LOGS.unshift({
        id: MOCK_AUDIT_LOGS.length + 1,
        userId,
        userName: userId === 1 ? "Administrator" : "Kasir",
        action,
        entityType,
        entityId,
        metadata: metadata ? JSON.stringify(metadata) : null,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error("Audit log error:", err);
    }
  }

  async getLogs(limit: number = 100): Promise<PaginatedResult<ActivityLog>> {
    if (!isTauriEnvironment()) {
      return {
        data: [...MOCK_AUDIT_LOGS],
        total: MOCK_AUDIT_LOGS.length,
        page: 1,
        pageSize: limit,
      };
    }
    return this.repo.findAll(limit);
  }
}

export const auditService = new AuditService();
