"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TransactionFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  dateFilter: string;
  onDateFilterChange: (value: string) => void;
}

export function TransactionFilters({
  search,
  onSearchChange,
  dateFilter,
  onDateFilterChange,
}: TransactionFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 bg-card p-4 rounded-xl border border-border/60 shadow-xs">
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Cari nomor invoice, nama kasir, atau pelanggan..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
          aria-label="Cari nomor invoice, nama kasir, atau pelanggan"
        />
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        <Select value={dateFilter} onValueChange={onDateFilterChange}>
          <SelectTrigger className="w-45" aria-label="Pilih Periode Waktu">
            <SelectValue placeholder="Pilih Periode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Waktu</SelectItem>
            <SelectItem value="today">Hari Ini</SelectItem>
            <SelectItem value="7days">7 Hari Terakhir</SelectItem>
            <SelectItem value="month">Bulan Ini</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}