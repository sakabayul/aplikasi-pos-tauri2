import { CustomerRepository } from "@/repositories/customers/customer.repository";
import { isTauriEnvironment } from "@/db/connection";
import type {
  Customer,
  CreateCustomerInput,
  UpdateCustomerInput,
  CustomerFilter,
} from "@/domain/customers/types";
import type { ID, PaginatedResult, Result } from "@/types/common";

const MOCK_CUSTOMERS: (Customer & { totalTransactions?: number; totalSpent?: number })[] = [
  {
    id: 1,
    name: "Budi Santoso",
    phone: "081234567890",
    email: "budi@example.com",
    address: "Jl. Sudirman No. 45, Jakarta",
    notes: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    totalTransactions: 3,
    totalSpent: 125000,
  },
  {
    id: 2,
    name: "Siti Rahma",
    phone: "085678901234",
    email: "siti@example.com",
    address: "Jl. Diponegoro No. 12, Bandung",
    notes: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    totalTransactions: 1,
    totalSpent: 45000,
  },
];

export class CustomerService {
  private repo: CustomerRepository;

  constructor() {
    this.repo = new CustomerRepository();
  }

  async getCustomers(filter: CustomerFilter = {}): Promise<PaginatedResult<Customer & { totalTransactions?: number; totalSpent?: number }>> {
    if (!isTauriEnvironment()) {
      let filtered = [...MOCK_CUSTOMERS];
      if (filter.search) {
        const q = filter.search.toLowerCase();
        filtered = filtered.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.phone?.toLowerCase().includes(q) ||
            c.email?.toLowerCase().includes(q)
        );
      }
      return {
        data: filtered,
        total: filtered.length,
        page: 1,
        pageSize: 50,
      };
    }
    return this.repo.findAll(filter);
  }

  async getCustomerById(id: ID): Promise<Customer | null> {
    if (!isTauriEnvironment()) {
      return MOCK_CUSTOMERS.find((c) => c.id === id) ?? null;
    }
    return this.repo.findById(id);
  }

  async createCustomer(input: CreateCustomerInput): Promise<Result<Customer>> {
    try {
      if (!input.name || input.name.trim().length === 0) {
        return { success: false, error: "Nama pelanggan wajib diisi." };
      }

      if (isTauriEnvironment()) {
        const id = await this.repo.create(input);
        const created = await this.repo.findById(id);
        if (!created) {
          return { success: false, error: "Gagal mengambil data pelanggan baru." };
        }
        return { success: true, data: created };
      }

      // Mock
      const newCust: Customer & { totalTransactions?: number; totalSpent?: number } = {
        id: MOCK_CUSTOMERS.length + 1,
        name: input.name.trim(),
        phone: input.phone?.trim() ?? null,
        email: input.email?.trim() ?? null,
        address: input.address?.trim() ?? null,
        notes: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        totalTransactions: 0,
        totalSpent: 0,
      };
      MOCK_CUSTOMERS.push(newCust);
      return { success: true, data: newCust };
    } catch (err) {
      return {
        success: false,
        error: `Gagal membuat pelanggan: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  async updateCustomer(id: ID, input: UpdateCustomerInput): Promise<Result<Customer>> {
    try {
      if (input.name !== undefined && input.name.trim().length === 0) {
        return { success: false, error: "Nama pelanggan tidak boleh kosong." };
      }

      if (isTauriEnvironment()) {
        await this.repo.update(id, input);
        const updated = await this.repo.findById(id);
        if (!updated) {
          return { success: false, error: "Pelanggan tidak ditemukan." };
        }
        return { success: true, data: updated };
      }

      // Mock
      const idx = MOCK_CUSTOMERS.findIndex((c) => c.id === id);
      if (idx === -1) return { success: false, error: "Pelanggan tidak ditemukan." };

      MOCK_CUSTOMERS[idx] = {
        ...MOCK_CUSTOMERS[idx],
        name: input.name?.trim() ?? MOCK_CUSTOMERS[idx].name,
        phone: input.phone !== undefined ? input.phone?.trim() ?? null : MOCK_CUSTOMERS[idx].phone,
        email: input.email !== undefined ? input.email?.trim() ?? null : MOCK_CUSTOMERS[idx].email,
        address: input.address !== undefined ? input.address?.trim() ?? null : MOCK_CUSTOMERS[idx].address,
        updatedAt: new Date().toISOString(),
      };

      return { success: true, data: MOCK_CUSTOMERS[idx] };
    } catch (err) {
      return {
        success: false,
        error: `Gagal memperbarui pelanggan: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  async deleteCustomer(id: ID): Promise<Result<boolean>> {
    try {
      if (isTauriEnvironment()) {
        const ok = await this.repo.delete(id);
        return { success: true, data: ok };
      }
      const idx = MOCK_CUSTOMERS.findIndex((c) => c.id === id);
      if (idx > -1) {
        MOCK_CUSTOMERS.splice(idx, 1);
      }
      return { success: true, data: true };
    } catch (err) {
      return {
        success: false,
        error: `Gagal menghapus pelanggan: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }
}

export const customerService = new CustomerService();
