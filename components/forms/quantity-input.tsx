"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface QuantityInputProps
  extends Omit<React.ComponentProps<typeof Input>, "value" | "onChange"> {
  value: number;
  min?: number;
  onValueChange: (value: number) => void;
}

export const QuantityInput = React.forwardRef<
  HTMLInputElement,
  QuantityInputProps
>(({ value, min = 1, onValueChange, className, ...props }, ref) => {
  // Local state untuk menangani saat pengguna menghapus angka sementara
  const [inputValue, setInputValue] = React.useState<string>(value.toString());

  // Sync state jika prop 'value' berubah dari luar
  React.useEffect(() => {
    setInputValue(value === 0 ? "" : value.toString());
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Hapus karakter non-angka dan cegah leading zero (01 -> 1)
    const cleanString = e.target.value.replace(/\D/g, "").replace(/^0+/, "");
    setInputValue(cleanString);

    if (cleanString !== "") {
      const parsed = parseInt(cleanString, 10);
      onValueChange(Math.max(min, parsed));
    }
  };

  const handleBlur = () => {
    // Jika kolom ditinggal kosong atau < min, kembalikan ke batas minimal
    if (!inputValue || parseInt(inputValue, 10) < min) {
      setInputValue(min.toString());
      onValueChange(min);
    }
  };

  return (
    <Input
      {...props}
      ref={ref}
      type="number"
      inputMode="numeric"
      value={inputValue}
      onChange={handleChange}
      onBlur={handleBlur}
      className={cn(
        "",
        className
      )}
    />
  );
});

QuantityInput.displayName = "QuantityInput";