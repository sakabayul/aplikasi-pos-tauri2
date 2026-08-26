import type { ID, Money, Timestamp } from "@/types/common";
import { PaymentMethod } from "./enums";

export enum TransactionStatus {
  COMPLETED = "completed",
  VOIDED = "voided",
}

export { PaymentMethod };

export interface Transaction {
  id: ID;
  invoiceNumber: string;
  cashSessionId: ID | null;
  cashierId: ID;
  customerId: ID | null;
  status: TransactionStatus;
  subtotal: Money;
  discountAmount: Money;
  total: Money;
  paymentMethod: PaymentMethod;
  amountPaid: Money;
  changeAmount: Money;
  notes: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  // Joined presentation & return fields
  userName?: string;
  customerName?: string | null;
  totalItems?: number;
  totalReturnedAmount?: Money; // Nominal retur pada transaksi ini (jika ada)
}

export interface TransactionItem {
  id: ID;
  transactionId: ID;
  productId: ID;
  productName: string;
  productSku: string;
  priceAtSale: Money;
  costAtSale: Money;
  quantity: number;
  discountAmount: Money;
  subtotal: Money;
  returnedQuantity?: number; // Jumlah yang sudah diretur dari item ini
}

export interface TransactionReturnInfo {
  id: ID;
  invoiceNumber: string;
  reason: string;
  totalAmount: Money;
  createdByName?: string;
  createdAt: Timestamp;
}

export interface TransactionWithItems extends Transaction {
  items: TransactionItem[];
  returns?: TransactionReturnInfo[];
}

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