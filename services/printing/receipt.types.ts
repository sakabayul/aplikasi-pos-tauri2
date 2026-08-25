import type { Money } from "@/types/common";

export type ReceiptPaperFormat = "58mm" | "80mm" | "A4";

export interface ReceiptStoreInfo {
  name: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  footer?: string | null;
  logoUrl?: string | null;
}

export interface ReceiptItemData {
  id: number;
  productName: string;
  productSku?: string;
  quantity: number;
  priceAtSale: Money;
  discountAmount: Money;
  subtotal: Money;
}

export interface ReceiptData {
  store: ReceiptStoreInfo;
  invoiceNumber: string;
  createdAt: string;
  cashierName: string;
  customerName?: string | null;
  items: ReceiptItemData[];
  subtotal: Money;
  discountAmount: Money;
  taxAmount: Money;
  total: Money;
  paymentMethod: string;
  amountPaid: Money;
  changeAmount: Money;
  notes?: string | null;
}
