import * as React from "react";
import { Search, Barcode, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingState } from "@/components/feedback/loading-state";
import type { ProductWithCategory, Category } from "@/domain/products/types";


interface PosProductCatalogProps {
  products: ProductWithCategory[];
  categories: Category[];
  isLoading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  barcodeInput: string;
  onBarcodeInputChange: (value: string) => void;
  onBarcodeSubmit: (e: React.FormEvent) => void;
  selectedCategoryId: number | null;
  onSelectCategory: (id: number | null) => void;
  onAddToCart: (product: ProductWithCategory) => void;
  formatRupiah: (amount: number) => string;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  barcodeInputRef: React.RefObject<HTMLInputElement | null>;
}

export const PosProductCatalog = React.memo(function PosProductCatalog({
  products,
  categories,
  isLoading,
  search,
  onSearchChange,
  barcodeInput,
  onBarcodeInputChange,
  onBarcodeSubmit,
  selectedCategoryId,
  onSelectCategory,
  onAddToCart,
  formatRupiah,
  searchInputRef,
  barcodeInputRef,
}: PosProductCatalogProps) {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-card rounded-2xl border border-border/60 shadow-xs overflow-hidden">
      <div className="p-4 border-b border-border/50 space-y-3 bg-muted/20">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              placeholder="Cari produk (F2)..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-9 bg-background"
              aria-label="Cari produk"
            />
          </div>

          <form onSubmit={onBarcodeSubmit} className="relative">
            <Barcode className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              ref={barcodeInputRef}
              placeholder="Scan barcode / Enter..."
              value={barcodeInput}
              onChange={(e) => onBarcodeInputChange(e.target.value)}
              className="pl-9 h-9 bg-background font-mono text-xs"
              aria-label="Scan barcode"
            />
          </form>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <Button
            variant={selectedCategoryId === null ? "default" : "outline"}
            size="sm"
            onClick={() => onSelectCategory(null)}
            className="h-7 px-3 rounded-full text-xs shrink-0"
          >
            Semua
          </Button>
          {categories.map((c) => (
            <Button
              key={c.id}
              variant={selectedCategoryId === c.id ? "default" : "outline"}
              size="sm"
              onClick={() => onSelectCategory(c.id)}
              className="h-7 px-3 rounded-full text-xs shrink-0"
            >
              {c.name}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <LoadingState message="Memuat produk..." />
        ) : products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="Tidak ada produk"
            description="Produk tidak ditemukan dalam pencarian atau kategori ini."
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {products.map((p) => {
              const isOutOfStock = p.stock <= 0;
              const isLowStock = p.stock <= p.minStock && p.stock > 0;

              return (
                <Card
                  key={p.id}
                  onClick={() => !isOutOfStock && onAddToCart(p)}
                  tabIndex={isOutOfStock ? -1 : 0}
                  role="button"
                  aria-disabled={isOutOfStock}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && !isOutOfStock) {
                      e.preventDefault();
                      onAddToCart(p);
                    }
                  }}
                  className={`group cursor-pointer transition-all duration-200 hover:border-primary/60 hover:shadow-md select-none ${
                    isOutOfStock ? "opacity-50 cursor-not-allowed bg-muted/40" : ""
                  }`}
                >
                  <CardContent className="p-3.5 flex flex-col justify-between h-full space-y-2">
                    <div>
                      <div className="flex items-start justify-between gap-1 mb-1">
                        <span className="text-[10px] font-mono text-muted-foreground truncate">
                          {p.sku}
                        </span>
                        {isOutOfStock ? (
                          <Badge variant="destructive" className="text-[9px] px-1.5 py-0">
                            Habis
                          </Badge>
                        ) : isLowStock ? (
                          <Badge variant="warning" className="text-[9px] px-1.5 py-0">
                            Sisa {p.stock}
                          </Badge>
                        ) : (
                          <span className="text-[10px] text-muted-foreground font-semibold">
                            Stok {p.stock}
                          </span>
                        )}
                      </div>
                      <h4 className="font-semibold text-sm line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                        {p.name}
                      </h4>
                    </div>

                    <div className="pt-2 border-t border-border/40 flex items-center justify-between">
                      <span className="font-bold text-sm text-foreground font-mono">
                        {formatRupiah(p.sellingPrice)}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        /{p.unit}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});