"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth.store";
import { UserRole } from "@/domain/auth/types";
import { LoadingState } from "@/components/feedback/loading-state";
import { isTauriEnvironment } from "@/db/connection";
import { initDatabase } from "@/db/init";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const session = useAuthStore((state) => state.session);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [dbInitialized, setDbInitialized] = React.useState(!isTauriEnvironment());

  React.useEffect(() => {
    // Initialize SQLite database on app boot if in Tauri
    if (isTauriEnvironment()) {
      initDatabase()
        .catch((err) => console.error("Auto DB init error:", err))
        .finally(() => setDbInitialized(true));
    }
  }, []);

  React.useEffect(() => {
    // Check Authentication and redirect
    if (dbInitialized) {
      if (!isAuthenticated || !session) {
        router.replace("/login");
      } else if (allowedRoles && !allowedRoles.includes(session.role)) {
        router.replace("/pos"); // Redirect unauthorized cashier to POS
      }
    }
  }, [dbInitialized, isAuthenticated, session, allowedRoles, router]);

  const isAuthorized =
    dbInitialized &&
    isAuthenticated &&
    Boolean(session) &&
    (!allowedRoles || (session && allowedRoles.includes(session.role)));

  if (!isAuthorized) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <LoadingState message="Memeriksa autentikasi..." />
      </div>
    );
  }

  return <>{children}</>;
}
