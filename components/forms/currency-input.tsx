"use client";

import * as React from "react";
import { Input } from "@/components/ui/input"; // Sesuaikan path Input UI Anda
import { cn } from "@/lib/utils";

export interface CurrencyInputProps
  extends Omit<React.ComponentProps<typeof Input>, "value" | "onChange"> {
  value: number;
  onValueChange: (value: number) => void;
  prefix?: string;
}

/**
 * Format angka numerik ke string Rupiah berformat ribuan (contoh: 100000 -> "100.000")
 */
function formatDisplayValue(value: number): string {
  if (value === 0 || Number.isNaN(value)) return "";
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Parses string berformat kembali menjadi angka murni (contoh: "100.000" -> 100000)
 */
function parseRawNumber(value: string): number {
  // Hapus semua karakter selain angka
  const cleanString = value.replace(/\D/g, "");
  if (!cleanString) return 0;
  // Parse Int otomatis menghapus leading zero (misal "01" -> 1)
  return parseInt(cleanString, 10);
}

export const CurrencyInput = React.forwardRef<
  HTMLInputElement,
  CurrencyInputProps
>(({ value, onValueChange, className, prefix, ...props }, ref) => {
  const displayValue = formatDisplayValue(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const numericValue = parseRawNumber(rawValue);
    onValueChange(numericValue);
  };

  return (
    <div className="relative flex items-center">
      {prefix && (
        <span className="absolute left-3 text-xs font-semibold text-muted-foreground select-none pointer-events-none">
          {prefix}
        </span>
      )}
      <Input
        {...props}
        ref={ref}
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        className={cn(prefix && "pl-9", className)}
      />
    </div>
  );
});

CurrencyInput.displayName = "CurrencyInput";