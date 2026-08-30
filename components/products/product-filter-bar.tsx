import { Search, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Category } from "@/domain/products/types";

interface ProductFilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  selectedCategoryId: string;
  onCategoryChange: (val: string) => void;
  categories: Category[];
  lowStockOnly: boolean;
  onToggleLowStock: () => void;
}

export function ProductFilterBar({
  search,
  onSearchChange,
  selectedCategoryId,
  onCategoryChange,
  categories,
  lowStockOnly,
  onToggleLowStock,
}: ProductFilterBarProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 bg-card p-4 rounded-xl border border-border/60 shadow-xs">
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Cari nama produk, SKU, atau barcode..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        <Select value={selectedCategoryId} onValueChange={onCategoryChange}>
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Semua Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id.toString()}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant={lowStockOnly ? "destructive" : "outline"}
          size="sm"
          onClick={onToggleLowStock}
          className="gap-1.5 shrink-0"
        >
          <AlertTriangle className="h-4 w-4" />
          <span>Stok Menipis</span>
        </Button>
      </div>
    </div>
  );
}