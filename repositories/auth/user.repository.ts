import { BaseRepository } from "../base.repository";
import type { User, UserRole, UserStatus } from "@/domain/auth/types";
import type { ID } from "@/types/common";

interface UserRow {
  id: number;
  name: string;
  username: string;
  password_hash: string;
  role: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

function mapRowToUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    role: row.role as UserRole,
    status: row.is_active === 1 ? ("active" as UserStatus) : ("inactive" as UserStatus),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class UserRepository extends BaseRepository {
  async findById(id: ID): Promise<User | null> {
    const rows = await this.select<UserRow>(
      "SELECT * FROM users WHERE id = $1 LIMIT 1;",
      [id]
    );
    return rows[0] ? mapRowToUser(rows[0]) : null;
  }

  async findByUsername(username: string): Promise<(User & { passwordHash: string }) | null> {
    const rows = await this.select<UserRow>(
      "SELECT * FROM users WHERE username = $1 LIMIT 1;",
      [username]
    );
    if (!rows[0]) return null;
    const user = mapRowToUser(rows[0]);
    return {
      ...user,
      passwordHash: rows[0].password_hash,
    };
  }

  async findAll(activeOnly = true): Promise<User[]> {
    const query = activeOnly
      ? "SELECT * FROM users WHERE is_active = 1 ORDER BY name ASC;"
      : "SELECT * FROM users ORDER BY name ASC;";
    const rows = await this.select<UserRow>(query);
    return rows.map(mapRowToUser);
  }

  async create(user: {
    name: string;
    username: string;
    passwordHash: string;
    role: UserRole;
  }): Promise<number> {
    const now = new Date().toISOString();
    const result = await this.execute(
      `INSERT INTO users (name, username, password_hash, role, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 1, $5, $5);`,
      [user.name, user.username, user.passwordHash, user.role, now]
    );
    return result.lastInsertId ?? 0;
  }

  async updateStatus(id: ID, isActive: boolean): Promise<boolean> {
    const now = new Date().toISOString();
    const result = await this.execute(
      "UPDATE users SET is_active = $1, updated_at = $2 WHERE id = $3;",
      [isActive ? 1 : 0, now, id]
    );
    return result.rowsAffected > 0;
  }
}
