import type { ID, Timestamp } from "@/types/common";

// ─── Enums ───────────────────────────────────────────────────────────────────

/**
 * Expanded Stock Movement Types as specified in PRD003 Modul 06.
 */
export enum MovementType {
  INITIAL = "INITIAL",
  PURCHASE = "PURCHASE",
  SALE = "SALE",
  RETURN = "RETURN",
  ADJUSTMENT_IN = "ADJUSTMENT_IN",
  ADJUSTMENT_OUT = "ADJUSTMENT_OUT",
  DAMAGE = "DAMAGE",
  LOSS = "LOSS",
}

// ─── Entities ─────────────────────────────────────────────────────────────────

/**
 * Stock movement record for auditable inventory tracking (BR-010).
 */
export interface StockMovement {
  id: ID;
  productId: ID;
  productName?: string;
  productSku?: string;
  type: MovementType;
  /** Quantity delta (positive or negative depending on type) */
  quantity: number;
  /** Stock level before this movement */
  stockBefore: number;
  /** Stock level after this movement */
  stockAfter: number;
  referenceType: string | null;
  referenceId: ID | null;
  note: string | null;
  createdBy: ID | null;
  createdByName?: string | null;
  createdAt: Timestamp;
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface StockAdjustmentInput {
  productId: ID;
  type: MovementType;
  quantity: number;
  reason: string;
  userId?: ID | null;
}

// ─── Filter Types ─────────────────────────────────────────────────────────────

export interface StockMovementFilter {
  productId?: ID;
  type?: MovementType;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}
