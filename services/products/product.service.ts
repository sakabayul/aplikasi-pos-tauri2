import { ProductRepository } from "@/repositories/products/product.repository";
import { isTauriEnvironment } from "@/db/connection";
import type {
  ProductWithCategory,
  CreateProductInput,
  UpdateProductInput,
  ProductFilter,
} from "@/domain/products/types";
import type { ID, PaginatedResult, Result } from "@/types/common";

const MOCK_PRODUCTS: ProductWithCategory[] = [
  { id: 1, sku: "SKU-001", barcode: "899123456001", name: "Indomie Goreng Original 85g", description: "Mie instan goreng", categoryId: 1, costPrice: 2800, sellingPrice: 3500, stock: 120, minStock: 20, unit: "pcs", image: null, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), category: { id: 1, name: "Makanan", description: null, createdAt: "", updatedAt: "" } },
  { id: 2, sku: "SKU-002", barcode: "899123456002", name: "Indomie Kuah Ayam Bawang 75g", description: "Mie instan kuah", categoryId: 1, costPrice: 2700, sellingPrice: 3500, stock: 100, minStock: 20, unit: "pcs", image: null, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), category: { id: 1, name: "Makanan", description: null, createdAt: "", updatedAt: "" } },
  { id: 3, sku: "SKU-003", barcode: "899123456003", name: "Aqua Air Mineral 600ml", description: "Air mineral botol sedang", categoryId: 2, costPrice: 2500, sellingPrice: 4000, stock: 8, minStock: 15, unit: "botol", image: null, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), category: { id: 2, name: "Minuman", description: null, createdAt: "", updatedAt: "" } },
  { id: 4, sku: "SKU-004", barcode: "899123456004", name: "Teh Pucuk Harum 350ml", description: "Minuman teh melati", categoryId: 2, costPrice: 2800, sellingPrice: 4000, stock: 60, minStock: 15, unit: "botol", image: null, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), category: { id: 2, name: "Minuman", description: null, createdAt: "", updatedAt: "" } },
  { id: 5, sku: "SKU-005", barcode: "899123456005", name: "Beras Ramos Super 5kg", description: "Beras putih kualitas premium", categoryId: 3, costPrice: 65000, sellingPrice: 75000, stock: 3, minStock: 5, unit: "karung", image: null, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), category: { id: 3, name: "Sembako", description: null, createdAt: "", updatedAt: "" } },
];

export class ProductService {
  private repo: ProductRepository;

  constructor() {
    this.repo = new ProductRepository();
  }

  async getProducts(filter: ProductFilter = {}): Promise<PaginatedResult<ProductWithCategory>> {
    if (!isTauriEnvironment()) {
      let filtered = [...MOCK_PRODUCTS].filter((p) => p.isActive);

      if (filter.search) {
        const q = filter.search.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            (p.barcode && p.barcode.includes(q))
        );
      }

      if (filter.categoryId) {
        filtered = filtered.filter((p) => p.categoryId === filter.categoryId);
      }

      if (filter.lowStockOnly) {
        filtered = filtered.filter((p) => p.stock <= p.minStock);
      }

      const page = filter.page ?? 1;
      const pageSize = filter.pageSize ?? 50;
      const total = filtered.length;
      const start = (page - 1) * pageSize;
      const data = filtered.slice(start, start + pageSize);

      return { data, total, page, pageSize };
    }

    return this.repo.findFiltered(filter);
  }

  async getProductById(id: ID): Promise<ProductWithCategory | null> {
    if (!isTauriEnvironment()) {
      return MOCK_PRODUCTS.find((p) => p.id === id) ?? null;
    }
    return this.repo.findById(id);
  }

  async createProduct(input: CreateProductInput): Promise<Result<number>> {
    try {
      // Validate SKU uniqueness
      if (isTauriEnvironment()) {
        const existingSku = await this.repo.findBySku(input.sku);
        if (existingSku) {
          return { success: false, error: `SKU '${input.sku}' sudah digunakan.` };
        }

        if (input.barcode) {
          const existingBarcode = await this.repo.findByBarcode(input.barcode);
          if (existingBarcode) {
            return { success: false, error: `Barcode '${input.barcode}' sudah digunakan.` };
          }
        }

        const id = await this.repo.create(input);
        return { success: true, data: id };
      }

      // Mock environment
      const existing = MOCK_PRODUCTS.find((p) => p.sku === input.sku && p.isActive);
      if (existing) {
        return { success: false, error: `SKU '${input.sku}' sudah digunakan.` };
      }

      const newId = MOCK_PRODUCTS.length + 1;
      MOCK_PRODUCTS.unshift({
        id: newId,
        ...input,
        barcode: input.barcode ?? null,
        description: input.description ?? null,
        categoryId: input.categoryId ?? null,
        image: input.image ?? null,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        category: null,
      });

      return { success: true, data: newId };
    } catch (error) {
      return {
        success: false,
        error: `Gagal menambahkan produk: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  async updateProduct(id: ID, input: UpdateProductInput): Promise<Result<boolean>> {
    try {
      if (isTauriEnvironment()) {
        if (input.sku) {
          const existing = await this.repo.findBySku(input.sku);
          if (existing && existing.id !== id) {
            return { success: false, error: `SKU '${input.sku}' sudah digunakan produk lain.` };
          }
        }

        if (input.barcode) {
          const existing = await this.repo.findByBarcode(input.barcode);
          if (existing && existing.id !== id) {
            return { success: false, error: `Barcode '${input.barcode}' sudah digunakan produk lain.` };
          }
        }

        const success = await this.repo.update(id, input);
        return { success: true, data: success };
      }

      const prod = MOCK_PRODUCTS.find((p) => p.id === id);
      if (prod) {
        Object.assign(prod, input);
        prod.updatedAt = new Date().toISOString();
      }
      return { success: true, data: true };
    } catch (error) {
      return {
        success: false,
        error: `Gagal memperbarui produk: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  async deleteProduct(id: ID): Promise<Result<boolean>> {
    try {
      if (isTauriEnvironment()) {
        const success = await this.repo.softDelete(id);
        return { success: true, data: success };
      }

      const prod = MOCK_PRODUCTS.find((p) => p.id === id);
      if (prod) {
        prod.isActive = false;
      }
      return { success: true, data: true };
    } catch (error) {
      return {
        success: false,
        error: `Gagal menghapus produk: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }
}

export const productService = new ProductService();
