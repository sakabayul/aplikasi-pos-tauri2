"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AuthSession, UserRole } from "@/domain/auth/types";

interface AuthState {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSession: (session: AuthSession | null) => void;
  logout: () => void;
  hasRole: (roles: UserRole | UserRole[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      session: null,
      isAuthenticated: false,
      isLoading: false,

      setSession: (session) =>
        set({
          session,
          isAuthenticated: Boolean(session),
        }),

      logout: () =>
        set({
          session: null,
          isAuthenticated: false,
        }),

      hasRole: (roles) => {
        const currentRole = get().session?.role;
        if (!currentRole) return false;
        const allowedRoles = Array.isArray(roles) ? roles : [roles];
        return allowedRoles.includes(currentRole);
      },
    }),
    {
      name: "pos_auth_session",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : ({} as Storage)
      ),
    }
  )
);
