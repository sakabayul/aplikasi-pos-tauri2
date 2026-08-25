import type { ID, Money, Timestamp } from "@/types/common";
import { PaymentMethod } from "./enums";

// ─── Enums ───────────────────────────────────────────────────────────────────

export enum TransactionStatus {
  COMPLETED = "completed",
  VOIDED = "voided",
}

export { PaymentMethod };

// ─── Entities ─────────────────────────────────────────────────────────────────

/**
 * Transaction (sale) header.
 * BR-005: Invoice number must be unique.
 * BR-007: Checkout must be atomic.
 */
export interface Transaction {
  id: ID;
  invoiceNumber: string;
  cashSessionId: ID | null;
  cashierId: ID;
  customerId: ID | null;
  status: TransactionStatus;
  /** Subtotal before discount (integer, Rupiah) */
  subtotal: Money;
  /** Transaction-level discount amount (integer, Rupiah) */
  discountAmount: Money;
  /** Final total after discount (integer, Rupiah) */
  total: Money;
  paymentMethod: PaymentMethod;
  /** Amount paid by customer (integer, Rupiah) */
  amountPaid: Money;
  /** Change given back (integer, Rupiah). BR-006: amountPaid >= total */
  changeAmount: Money;
  notes: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  // Optional joined presentation fields
  userName?: string;
  customerName?: string | null;
  totalItems?: number;
}

/**
 * Individual line item within a transaction.
 * BR-008: price_at_sale and cost_at_sale are snapshot values — immune to future product price changes.
 */
export interface TransactionItem {
  id: ID;
  transactionId: ID;
  productId: ID;
  productName: string;
  productSku: string;
  /** Unit selling price at time of sale (integer, Rupiah) */
  priceAtSale: Money;
  /** Unit cost price at time of sale (integer, Rupiah) */
  costAtSale: Money;
  quantity: number;
  /** Item-level discount amount (integer, Rupiah) */
  discountAmount: Money;
  /** Line total = (priceAtSale * quantity) - discountAmount */
  subtotal: Money;
}

/** Full transaction with its line items */
export interface TransactionWithItems extends Transaction {
  items: TransactionItem[];
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface CartItem {
  productId: ID;
  productName: string;
  productSku: string;
  priceAtSale: Money;
  costAtSale: Money;
  quantity: number;
  discountAmount: Money;
}

export interface CheckoutInput {
  cashSessionId: ID | null;
  cashierId: ID;
  customerId: ID | null;
  items: CartItem[];
  discountAmount: Money;
  paymentMethod: PaymentMethod;
  amountPaid: Money;
  notes?: string;
}

// ─── Filter Types ─────────────────────────────────────────────────────────────

export interface TransactionFilter {
  search?: string;
  cashierId?: ID;
  customerId?: ID;
  status?: TransactionStatus;
  paymentMethod?: PaymentMethod;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}
