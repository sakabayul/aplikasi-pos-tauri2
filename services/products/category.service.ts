import { CategoryRepository } from "@/repositories/products/category.repository";
import { isTauriEnvironment } from "@/db/connection";
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/domain/products/types";
import type { ID, Result } from "@/types/common";

const MOCK_CATEGORIES: Category[] = [
  { id: 1, name: "Makanan", description: "Produk makanan pokok dan instan", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 2, name: "Minuman", description: "Minuman ringan, air mineral, teh, kopi", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 3, name: "Sembako", description: "Sembilan bahan pokok rumah tangga", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 4, name: "Snack & Cemilan", description: "Makanan ringan dan biskuit", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 5, name: "Perawatan & Kebersihan", description: "Sabun, sampo, deterjen pembersih", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

export class CategoryService {
  private repo: CategoryRepository;

  constructor() {
    this.repo = new CategoryRepository();
  }

  async getCategories(): Promise<Category[]> {
    if (!isTauriEnvironment()) {
      return MOCK_CATEGORIES;
    }
    return this.repo.findAll();
  }

  async getCategoryById(id: ID): Promise<Category | null> {
    if (!isTauriEnvironment()) {
      return MOCK_CATEGORIES.find((c) => c.id === id) ?? null;
    }
    return this.repo.findById(id);
  }

  async createCategory(input: CreateCategoryInput): Promise<Result<number>> {
    try {
      if (!input.name.trim()) {
        return { success: false, error: "Nama kategori wajib diisi." };
      }

      if (!isTauriEnvironment()) {
        const newId = MOCK_CATEGORIES.length + 1;
        MOCK_CATEGORIES.push({
          id: newId,
          name: input.name,
          description: input.description ?? null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        return { success: true, data: newId };
      }

      const id = await this.repo.create(input);
      return { success: true, data: id };
    } catch (error) {
      return {
        success: false,
        error: `Gagal membuat kategori: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  async updateCategory(id: ID, input: UpdateCategoryInput): Promise<Result<boolean>> {
    try {
      if (!isTauriEnvironment()) {
        const cat = MOCK_CATEGORIES.find((c) => c.id === id);
        if (cat) {
          if (input.name) cat.name = input.name;
          if (input.description !== undefined) cat.description = input.description;
          cat.updatedAt = new Date().toISOString();
        }
        return { success: true, data: true };
      }

      const success = await this.repo.update(id, input);
      return { success: true, data: success };
    } catch (error) {
      return {
        success: false,
        error: `Gagal memperbarui kategori: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  async deleteCategory(id: ID): Promise<Result<boolean>> {
    try {
      if (!isTauriEnvironment()) {
        const idx = MOCK_CATEGORIES.findIndex((c) => c.id === id);
        if (idx !== -1) MOCK_CATEGORIES.splice(idx, 1);
        return { success: true, data: true };
      }

      const success = await this.repo.delete(id);
      return { success: true, data: success };
    } catch (error) {
      return {
        success: false,
        error: `Gagal menghapus kategori: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }
}

export const categoryService = new CategoryService();
