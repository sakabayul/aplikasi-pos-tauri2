"use client";

import { useAuthStore } from "@/stores/auth.store";
import { UserRole } from "@/domain/auth/types";

export function useAuth() {
  const session = useAuthStore((state) => state.session);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);
  const setSession = useAuthStore((state) => state.setSession);

  const isAdmin = session?.role === UserRole.ADMIN;
  const isCashier = session?.role === UserRole.CASHIER;

  const hasRole = (allowedRoles: UserRole | UserRole[]) => {
    if (!session) return false;
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    return roles.includes(session.role);
  };

  return {
    session,
    isAuthenticated,
    user: session,
    isAdmin,
    isCashier,
    hasRole,
    logout,
    setSession,
  };
}
