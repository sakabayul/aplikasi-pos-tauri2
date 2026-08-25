import type { ID, Money, Timestamp } from "@/types/common";

// ─── Enums ───────────────────────────────────────────────────────────────────

export enum ProductStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
}

// ─── Entities ─────────────────────────────────────────────────────────────────

export interface Category {
  id: ID;
  name: string;
  description: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Product entity.
 * BR-001: SKU must be unique.
 * BR-002: Barcode must be unique if filled.
 * BR-003: costPrice and sellingPrice are stored as integer (Rupiah).
 * BR-009: Products with transaction history cannot be physically deleted (soft delete).
 */
export interface Product {
  id: ID;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  categoryId: ID | null;
  /** Cost price in Rupiah (integer) */
  costPrice: Money;
  /** Selling price in Rupiah (integer) */
  sellingPrice: Money;
  stock: number;
  /** Minimum stock level before low-stock alert triggers */
  minStock: number;
  unit: string;
  image: string | null;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** Product with its category resolved */
export interface ProductWithCategory extends Product {
  category: Category | null;
}

// ─── Input / Update Types ─────────────────────────────────────────────────────

export interface CreateProductInput {
  sku: string;
  barcode?: string | null;
  name: string;
  description?: string | null;
  categoryId?: ID | null;
  costPrice: Money;
  sellingPrice: Money;
  stock: number;
  minStock: number;
  unit: string;
  image?: string | null;
}

export interface UpdateProductInput {
  sku?: string;
  barcode?: string | null;
  name?: string;
  description?: string | null;
  categoryId?: ID | null;
  costPrice?: Money;
  sellingPrice?: Money;
  minStock?: number;
  unit?: string;
  image?: string | null;
  isActive?: boolean;
}

export interface CreateCategoryInput {
  name: string;
  description?: string | null;
}

export interface UpdateCategoryInput {
  name?: string;
  description?: string | null;
}

// ─── Filter Types ─────────────────────────────────────────────────────────────

export interface ProductFilter {
  search?: string;
  categoryId?: ID | null;
  status?: ProductStatus;
  /** Only return products with stock <= minStock */
  lowStockOnly?: boolean;
  page?: number;
  pageSize?: number;
}
