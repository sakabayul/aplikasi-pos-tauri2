import { BaseRepository } from "../base.repository";
import type {
  Customer,
  CreateCustomerInput,
  UpdateCustomerInput,
  CustomerFilter,
} from "@/domain/customers/types";
import type { ID, PaginatedResult } from "@/types/common";

interface CustomerRow {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
  total_transactions?: number;
  total_spent?: number;
}

function mapRowToCustomer(row: CustomerRow): Customer & { totalTransactions?: number; totalSpent?: number } {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    notes: null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    totalTransactions: row.total_transactions,
    totalSpent: row.total_spent,
  };
}

export class CustomerRepository extends BaseRepository {
  async findAll(filter: CustomerFilter = {}): Promise<PaginatedResult<Customer & { totalTransactions?: number; totalSpent?: number }>> {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 50;
    const offset = (page - 1) * pageSize;

    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (filter.search) {
      conditions.push(`(c.name LIKE $${paramIndex} OR c.phone LIKE $${paramIndex} OR c.email LIKE $${paramIndex})`);
      params.push(`%${filter.search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countRows = await this.select<{ count: number }>(
      `SELECT COUNT(*) as count FROM customers c ${whereClause};`,
      params
    );
    const total = countRows[0]?.count ?? 0;

    const query = `
      SELECT c.*,
             (SELECT COUNT(*) FROM transactions WHERE customer_id = c.id) as total_transactions,
             (SELECT COALESCE(SUM(total_amount), 0) FROM transactions WHERE customer_id = c.id) as total_spent
      FROM customers c
      ${whereClause}
      ORDER BY c.name ASC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1};
    `;
    params.push(pageSize, offset);

    const rows = await this.select<CustomerRow>(query, params);

    return {
      data: rows.map(mapRowToCustomer),
      total,
      page,
      pageSize,
    };
  }

  async findById(id: ID): Promise<Customer | null> {
    const rows = await this.select<CustomerRow>(
      "SELECT * FROM customers WHERE id = $1 LIMIT 1;",
      [id]
    );
    return rows[0] ? mapRowToCustomer(rows[0]) : null;
  }

  async create(input: CreateCustomerInput): Promise<number> {
    const now = new Date().toISOString();
    const result = await this.execute(
      `INSERT INTO customers (name, phone, email, address, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $5);`,
      [
        input.name,
        input.phone ?? null,
        input.email ?? null,
        input.address ?? null,
        now,
      ]
    );
    return result.lastInsertId ?? 0;
  }

  async update(id: ID, input: UpdateCustomerInput): Promise<boolean> {
    const now = new Date().toISOString();
    const result = await this.execute(
      `UPDATE customers SET
         name = COALESCE($1, name),
         phone = COALESCE($2, phone),
         email = COALESCE($3, email),
         address = COALESCE($4, address),
         updated_at = $5
       WHERE id = $6;`,
      [
        input.name ?? null,
        input.phone ?? null,
        input.email ?? null,
        input.address ?? null,
        now,
        id,
      ]
    );
    return result.rowsAffected > 0;
  }

  async delete(id: ID): Promise<boolean> {
    const result = await this.execute(
      "DELETE FROM customers WHERE id = $1;",
      [id]
    );
    return result.rowsAffected > 0;
  }
}
