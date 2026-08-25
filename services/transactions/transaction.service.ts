import { TransactionRepository } from "@/repositories/transactions/transaction.repository";
import { isTauriEnvironment } from "@/db/connection";
import { auditService } from "@/services/audit/audit.service";
import {
  type Transaction,
  type TransactionWithItems,
  type CheckoutInput,
  type TransactionFilter,
  TransactionStatus,
  PaymentMethod,
} from "@/domain/transactions/types";
import type { ID, PaginatedResult, Result } from "@/types/common";

const MOCK_TRANSACTIONS: (Transaction & { userName?: string; customerName?: string | null; totalItems?: number })[] = [
  {
    id: 1,
    invoiceNumber: "INV-20260824-0001",
    cashSessionId: null,
    cashierId: 1,
    customerId: null,
    status: TransactionStatus.COMPLETED,
    subtotal: 15000,
    discountAmount: 0,
    total: 15000,
    paymentMethod: PaymentMethod.CASH,
    amountPaid: 20000,
    changeAmount: 5000,
    notes: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    userName: "Administrator",
    customerName: null,
    totalItems: 4,
  },
];

export class TransactionService {
  private repo: TransactionRepository;

  constructor() {
    this.repo = new TransactionRepository();
  }

  /**
   * Validates checkout input and executes atomic transaction.
   */
  async checkout(input: CheckoutInput): Promise<Result<{ transactionId: ID; invoiceNumber: string }>> {
    try {
      // 1. Validation
      if (!input.items || input.items.length === 0) {
        return { success: false, error: "Keranjang belanja masih kosong." };
      }

      for (const item of input.items) {
        if (item.quantity <= 0) {
          return { success: false, error: `Jumlah item '${item.productName}' tidak valid.` };
        }
      }

      const subtotal = input.items.reduce((sum, item) => {
        const itemSubtotal = item.priceAtSale * item.quantity - item.discountAmount;
        return sum + Math.max(0, itemSubtotal);
      }, 0);
      const totalAmount = Math.max(0, subtotal - input.discountAmount);

      if (input.paymentMethod === PaymentMethod.CASH && input.amountPaid < totalAmount) {
        return {
          success: false,
          error: `Uang tunai kurang. Total tagihan: Rp ${totalAmount.toLocaleString("id-ID")}, dibayar: Rp ${input.amountPaid.toLocaleString("id-ID")}.`,
        };
      }

      // 2. Execution
      if (isTauriEnvironment()) {
        const result = await this.repo.createTransactionAtomic(input);
        await auditService.log(input.cashierId, "TRANSACTION_CHECKOUT", "transaction", result.transactionId, {
          invoice: result.invoiceNumber,
          total: totalAmount,
          itemCount: input.items.length,
        });
        return { success: true, data: result };
      }

      // 3. Mock environment
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const dd = String(today.getDate()).padStart(2, "0");
      const hh = String(today.getHours()).padStart(2, "0");
      const min = String(today.getMinutes()).padStart(2, "0");
      const ss = String(today.getSeconds()).padStart(2, "0");
      const invoiceNumber = `INV-${yyyy}${mm}${dd}${hh}${min}${ss}-${String(MOCK_TRANSACTIONS.length + 1).padStart(4, "0")}`;
      const transactionId = MOCK_TRANSACTIONS.length + 1;

      MOCK_TRANSACTIONS.unshift({
        id: transactionId,
        invoiceNumber,
        cashSessionId: null,
        cashierId: input.cashierId,
        customerId: input.customerId,
        status: TransactionStatus.COMPLETED,
        subtotal,
        discountAmount: input.discountAmount,
        total: totalAmount,
        paymentMethod: input.paymentMethod,
        amountPaid: input.amountPaid,
        changeAmount: Math.max(0, input.amountPaid - totalAmount),
        notes: input.notes ?? null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userName: "Kasir",
        customerName: null,
        totalItems: input.items.reduce((sum, i) => sum + i.quantity, 0),
      });

      return { success: true, data: { transactionId, invoiceNumber } };
    } catch (error) {
      return {
        success: false,
        error: `Transaksi gagal: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  async getTransactions(filter: TransactionFilter = {}): Promise<PaginatedResult<Transaction & { userName?: string; customerName?: string | null; totalItems?: number }>> {
    if (!isTauriEnvironment()) {
      let filtered = [...MOCK_TRANSACTIONS];
      if (filter.search) {
        const q = filter.search.toLowerCase();
        filtered = filtered.filter((t) => t.invoiceNumber.toLowerCase().includes(q));
      }
      return {
        data: filtered,
        total: filtered.length,
        page: 1,
        pageSize: 50,
      };
    }
    return this.repo.findFiltered(filter);
  }

  async getTransactionById(id: ID): Promise<TransactionWithItems | null> {
    if (!isTauriEnvironment()) {
      const tx = MOCK_TRANSACTIONS.find((t) => t.id === id);
      if (!tx) return null;
      return {
        ...tx,
        items: [
          {
            id: 1,
            transactionId: tx.id,
            productId: 1,
            productName: "Indomie Goreng Original 85g",
            productSku: "SKU-001",
            priceAtSale: 3500,
            costAtSale: 2800,
            quantity: 2,
            discountAmount: 0,
            subtotal: 7000,
          },
        ],
      };
    }
    return this.repo.findByIdWithItems(id);
  }
}

export const transactionService = new TransactionService();
