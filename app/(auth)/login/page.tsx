"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Store, ShieldCheck, UserCheck, KeyRound, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { authService } from "@/services/auth/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { UserRole } from "@/domain/auth/types";
import { initDatabase } from "@/db/init";
import { isTauriEnvironment } from "@/db/connection";

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);

  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    // Initialize DB on login page load if in Tauri
    if (isTauriEnvironment()) {
      initDatabase().catch(console.error);
    }
  }, []);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Harap isi username dan password.");
      return;
    }

    setIsLoading(true);
    setError(null);

    const result = await authService.login({
      username: username.trim(),
      password: password.trim(),
    });

    setIsLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setSession(result.data);

    // Redirect based on role
    if (result.data.role === UserRole.ADMIN) {
      router.push("/dashboard");
    } else {
      router.push("/pos");
    }
  };

  const setQuickCredentials = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError(null);
  };

  return (
    <main className="flex min-h-screen w-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
            <Store className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">POS Toko Retail</h1>
          <p className="text-sm text-muted-foreground">
            Point of Sale Desktop — Local-First & Offline Capable
          </p>
        </div>

        {/* Login Card Form */}
        <Card className="border-border/60 shadow-lg">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-xl">Masuk ke Sistem</CardTitle>
            <CardDescription>
              Masukkan username dan password atau PIN Anda
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="username">Username</Label>
                <div className="relative">
                  <Input
                    id="username"
                    type="text"
                    placeholder="Contoh: admin atau kasir"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={isLoading}
                    autoFocus
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password / PIN</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
              </div>

              <Button
                type="submit"
                className="w-full mt-2 font-semibold"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Memverifikasi...
                  </>
                ) : (
                  <>
                    <KeyRound className="mr-2 h-4 w-4" />
                    Masuk
                  </>
                )}
              </Button>
            </CardContent>
          </form>

          {/* Quick Demo Credentials */}
          <CardFooter className="flex flex-col border-t border-border/40 bg-muted/20 p-4 gap-2">
            <p className="text-xs text-muted-foreground font-medium text-center mb-1">
              Akun Cepat (Development / Demo):
            </p>
            <div className="grid grid-cols-2 gap-2 w-full">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs gap-1.5 h-8 border-border/70"
                onClick={() => setQuickCredentials("admin", "admin123")}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                <span>Admin</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs gap-1.5 h-8 border-border/70"
                onClick={() => setQuickCredentials("kasir", "kasir123")}
              >
                <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>Kasir</span>
              </Button>
            </div>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
