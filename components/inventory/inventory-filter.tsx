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
import { MovementType } from "@/domain/inventory/types";

interface InventoryFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedType: string;
  onTypeChange: (type: string) => void;
  movementTypeLabels: Record<
    MovementType,
    { label: string; isAddition: boolean; color: string }
  >;
}

export function InventoryFilter({
  search,
  onSearchChange,
  selectedType,
  onTypeChange,
  movementTypeLabels,
}: InventoryFilterProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-card p-4 rounded-xl border border-border/60 shadow-xs">
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Cari mutasi stok (nama produk, SKU, alasan)..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
          aria-label="Cari mutasi stok"
        />
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        <Select value={selectedType} onValueChange={onTypeChange}>
          <SelectTrigger className="w-50" aria-label="Filter tipe mutasi">
            <SelectValue placeholder="Semua Tipe Mutasi" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Tipe Mutasi</SelectItem>
            {Object.entries(movementTypeLabels).map(([key, value]) => (
              <SelectItem key={key} value={key}>
                {value.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}