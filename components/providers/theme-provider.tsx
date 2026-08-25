"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ThemeProviderProps } from "next-themes";

/**
 * Client Component wrapper for next-themes ThemeProvider.
 * Must be a Client Component because ThemeProvider uses context internally.
 * Usage: wrap in Server Component layout, pass children as slot.
 */
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
