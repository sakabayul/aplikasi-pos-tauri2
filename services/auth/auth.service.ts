import { UserRepository } from "@/repositories/auth/user.repository";
import { verifyPassword, hashPassword } from "@/lib/crypto";
import { isTauriEnvironment } from "@/db/connection";
import { auditService } from "@/services/audit/audit.service";
import type {
  AuthSession,
  LoginInput,
  User,
  UserRole,
  UserStatus,
  CreateUserInput,
} from "@/domain/auth/types";
import type { Result } from "@/types/common";

export class AuthService {
  private userRepo: UserRepository;

  constructor() {
    this.userRepo = new UserRepository();
  }

  /**
   * Authenticates user with username & password/PIN.
   * Returns AuthSession on success.
   */
  async login(input: LoginInput): Promise<Result<AuthSession>> {
    try {
      // 1. Fallback demo users if outside Tauri environment (e.g. web dev browser)
      if (!isTauriEnvironment()) {
        if (input.username === "admin" && input.password === "admin123") {
          return {
            success: true,
            data: {
              userId: 1,
              username: "admin",
              name: "Administrator (Demo)",
              role: "admin" as UserRole,
              loginAt: Date.now(),
            },
          };
        }
        if (input.username === "kasir" && input.password === "kasir123") {
          return {
            success: true,
            data: {
              userId: 2,
              username: "kasir",
              name: "Kasir Toko (Demo)",
              role: "cashier" as UserRole,
              loginAt: Date.now(),
            },
          };
        }
        return {
          success: false,
          error: "Username atau password salah. Coba: admin / admin123",
        };
      }

      // 2. Query user from SQLite database
      const user = await this.userRepo.findByUsername(input.username);
      if (!user) {
        return { success: false, error: "Username tidak ditemukan." };
      }

      if (user.status !== "active") {
        return { success: false, error: "Akun ini telah dinonaktifkan." };
      }

      // 3. Verify password hash
      const isMatch = await verifyPassword(input.password, user.passwordHash);
      if (!isMatch) {
        return { success: false, error: "Password atau PIN salah." };
      }

      const session = {
        userId: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        loginAt: Date.now(),
      };

      await auditService.log(user.id, "AUTH_LOGIN", "auth", user.id, {
        username: user.username,
        role: user.role,
      });

      return {
        success: true,
        data: session,
      };
    } catch (error) {
      return {
        success: false,
        error: `Login gagal: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  /**
   * Registers a new user with hashed password.
   */
  async createUser(input: CreateUserInput): Promise<Result<number>> {
    try {
      const existing = await this.userRepo.findByUsername(input.username);
      if (existing) {
        return { success: false, error: "Username sudah digunakan." };
      }

      const passwordHash = await hashPassword(input.password);
      const userId = await this.userRepo.create({
        name: input.name,
        username: input.username,
        passwordHash,
        role: input.role,
      });

      return { success: true, data: userId };
    } catch (error) {
      return {
        success: false,
        error: `Gagal membuat user: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  /**
   * Gets all active users.
   */
  async getUsers(): Promise<User[]> {
    if (!isTauriEnvironment()) {
      return [
        {
          id: 1,
          username: "admin",
          name: "Administrator",
          role: "admin" as UserRole,
          status: "active" as unknown as UserStatus,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 2,
          username: "kasir",
          name: "Kasir Toko",
          role: "cashier" as UserRole,
          status: "active" as unknown as UserStatus,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
    }
    return this.userRepo.findAll(false);
  }
}

export const authService = new AuthService();
