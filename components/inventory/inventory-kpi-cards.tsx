import * as React from "react";
import { Boxes, Package, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProductWithCategory } from "@/domain/products/types";

interface InventoryKpiCardsProps {
  products: ProductWithCategory[];
}

export const InventoryKpiCards = React.memo(function InventoryKpiCards({
  products,
}: InventoryKpiCardsProps) {
  const totalProducts = products.length;
  const totalStockItems = React.useMemo(
    () => products.reduce((sum, p) => sum + p.stock, 0),
    [products]
  );
  const lowStockCount = React.useMemo(
    () => products.filter((p) => p.stock <= p.minStock && p.stock > 0).length,
    [products]
  );
  const outOfStockCount = React.useMemo(
    () => products.filter((p) => p.stock <= 0).length,
    [products]
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Jenis Produk
          </CardTitle>
          <Boxes className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalProducts} SKU</div>
          <p className="text-xs text-muted-foreground mt-1">Master produk aktif</p>
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Total Kuantitas Fisik
          </CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalStockItems} unit</div>
          <p className="text-xs text-muted-foreground mt-1">Total seluruh item di gudang</p>
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Stok Menipis
          </CardTitle>
          <AlertTriangle className="h-4 w-4 text-amber-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {lowStockCount} SKU
          </div>
          <p className="text-xs text-muted-foreground mt-1">Stok di bawah batas minimum</p>
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Habis (Out of Stock)
          </CardTitle>
          <AlertTriangle className="h-4 w-4 text-rose-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-rose-600 dark:text-rose-400">
            {outOfStockCount} SKU
          </div>
          <p className="text-xs text-muted-foreground mt-1">Stok kosong butuh restock</p>
        </CardContent>
      </Card>
    </div>
  );
});