import type { ID, Timestamp } from "@/types/common";

// ─── Enums ───────────────────────────────────────────────────────────────────

export enum UserRole {
  ADMIN = "admin",
  CASHIER = "cashier",
}

export enum UserStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
}

// ─── Entities ─────────────────────────────────────────────────────────────────

export interface User {
  id: ID;
  username: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ─── Auth Session ─────────────────────────────────────────────────────────────

export interface AuthSession {
  userId: ID;
  username: string;
  name: string;
  role: UserRole;
  /** Unix timestamp (ms) when session was created */
  loginAt: number;
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface LoginInput {
  username: string;
  /** Plain-text password — hashed before storage */
  password: string;
}

export interface CreateUserInput {
  username: string;
  name: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserInput {
  name?: string;
  password?: string;
  role?: UserRole;
  status?: UserStatus;
}

// ─── Permission helpers ───────────────────────────────────────────────────────

/** Actions that require ADMIN role */
export const ADMIN_ONLY_ACTIONS = [
  "manage_users",
  "view_reports",
  "manage_settings",
  "backup_restore",
  "view_audit_log",
] as const;

export type AdminAction = (typeof ADMIN_ONLY_ACTIONS)[number];
