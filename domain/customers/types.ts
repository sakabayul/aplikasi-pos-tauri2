import type { ID, Timestamp } from "@/types/common";

// ─── Entities ─────────────────────────────────────────────────────────────────

export interface Customer {
  id: ID;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface CreateCustomerInput {
  name: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  notes?: string | null;
}

export interface UpdateCustomerInput {
  name?: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  notes?: string | null;
}

// ─── Filter Types ─────────────────────────────────────────────────────────────

export interface CustomerFilter {
  search?: string;
  page?: number;
  pageSize?: number;
}
