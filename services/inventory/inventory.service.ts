import { InventoryRepository } from "@/repositories/inventory/inventory.repository";
import { ProductRepository } from "@/repositories/products/product.repository";
import { isTauriEnvironment } from "@/db/connection";
import {
  type StockMovement,
  type StockMovementFilter,
  type StockAdjustmentInput,
  MovementType,
} from "@/domain/inventory/types";
import type { PaginatedResult, Result } from "@/types/common";

const MOCK_MOVEMENTS: StockMovement[] = [
  {
    id: 1,
    productId: 1,
    productName: "Indomie Goreng Original 85g",
    productSku: "SKU-001",
    type: MovementType.INITIAL,
    quantity: 120,
    stockBefore: 0,
    stockAfter: 120,
    referenceType: null,
    referenceId: null,
    note: "Stok awal pembukaan toko",
    createdBy: 1,
    createdByName: "Administrator",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    productId: 3,
    productName: "Aqua Air Mineral 600ml",
    productSku: "SKU-003",
    type: MovementType.SALE,
    quantity: -2,
    stockBefore: 10,
    stockAfter: 8,
    referenceType: "transaction",
    referenceId: 1,
    note: "Penjualan kasir #INV-001",
    createdBy: 2,
    createdByName: "Kasir Toko",
    createdAt: new Date().toISOString(),
  },
];

export class InventoryService {
  private repo: InventoryRepository;
  private productRepo: ProductRepository;

  constructor() {
    this.repo = new InventoryRepository();
    this.productRepo = new ProductRepository();
  }

  async getMovements(filter: StockMovementFilter = {}): Promise<PaginatedResult<StockMovement>> {
    if (!isTauriEnvironment()) {
      let filtered = [...MOCK_MOVEMENTS];
      if (filter.productId) {
        filtered = filtered.filter((m) => m.productId === filter.productId);
      }
      if (filter.type) {
        filtered = filtered.filter((m) => m.type === filter.type);
      }
      if (filter.search) {
        const q = filter.search.toLowerCase();
        filtered = filtered.filter(
          (m) =>
            (m.productName && m.productName.toLowerCase().includes(q)) ||
            (m.productSku && m.productSku.toLowerCase().includes(q)) ||
            (m.note && m.note.toLowerCase().includes(q))
        );
      }
      return {
        data: filtered,
        total: filtered.length,
        page: 1,
        pageSize: 50,
      };
    }

    return this.repo.findMovements(filter);
  }

  /**
   * Adjusts product stock and records an audit movement.
   * Enforces business rule: stock cannot be negative.
   */
  async adjustStock(input: StockAdjustmentInput): Promise<Result<number>> {
    try {
      if (input.quantity <= 0) {
        return { success: false, error: "Jumlah penyesuaian harus lebih dari 0." };
      }

      // Determine delta based on movement type
      let delta = input.quantity;
      const isDecrease = [
        MovementType.ADJUSTMENT_OUT,
        MovementType.DAMAGE,
        MovementType.LOSS,
        MovementType.SALE,
      ].includes(input.type);

      if (isDecrease) {
        delta = -Math.abs(input.quantity);
      }

      if (isTauriEnvironment()) {
        const product = await this.productRepo.findById(input.productId);
        if (!product) {
          return { success: false, error: "Produk tidak ditemukan." };
        }

        const stockBefore = product.stock;
        const stockAfter = stockBefore + delta;

        if (stockAfter < 0) {
          return {
            success: false,
            error: `Stok tidak mencukupi. Stok saat ini: ${stockBefore}, pengurangan: ${Math.abs(delta)}. Stok tidak boleh negatif.`,
          };
        }

        const movementId = await this.repo.recordMovement({
          productId: input.productId,
          type: input.type,
          quantity: delta,
          stockBefore,
          stockAfter,
          referenceType: "adjustment",
          note: input.reason,
          createdBy: input.userId ?? null,
        });

        return { success: true, data: movementId };
      }

      // Mock environment fallback
      const movementId = MOCK_MOVEMENTS.length + 1;
      MOCK_MOVEMENTS.unshift({
        id: movementId,
        productId: input.productId,
        productName: "Produk Demo",
        productSku: "SKU-DEMO",
        type: input.type,
        quantity: delta,
        stockBefore: 10,
        stockAfter: 10 + delta,
        referenceType: "adjustment",
        referenceId: null,
        note: input.reason,
        createdBy: input.userId ?? 1,
        createdByName: "User",
        createdAt: new Date().toISOString(),
      });

      return { success: true, data: movementId };
    } catch (error) {
      return {
        success: false,
        error: `Gagal menyesuaikan stok: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }
}

export const inventoryService = new InventoryService();
