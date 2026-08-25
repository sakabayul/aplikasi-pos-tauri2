/**
 * Shared primitive types used across all domain layers.
 * These are building blocks — not domain-specific.
 */

/** Primary key type for all database entities */
export type ID = number;

/** ISO 8601 datetime string as returned from SQLite */
export type Timestamp = string;

/**
 * Monetary value stored as an integer in Rupiah (IDR).
 * BR-003: All currency MUST be stored as integer.
 * Example: Rp 150.000 → 150000
 * Never use floating point for money representation.
 */
export type Money = number;

/** Pagination result wrapper for any list query */
export interface PaginatedResult<T> {
  data: T[];
  /** Total records matching the filter (before pagination) */
  total: number;
  page: number;
  pageSize: number;
}

/**
 * Result type for operations that can fail.
 * Use this instead of throwing in service/repository layers.
 */
export type Result<T, E = string> =
  | { success: true; data: T }
  | { success: false; error: E };

/** Sort direction */
export type SortDirection = "asc" | "desc";

/** Base fields present on every database entity */
export interface BaseEntity {
  id: ID;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
