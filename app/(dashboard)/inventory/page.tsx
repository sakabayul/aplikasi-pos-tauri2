"use client";

import * as React from "react";
import { PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { productService } from "@/services/products/product.service";
import { inventoryService } from "@/services/inventory/inventory.service";
import { useAuthStore } from "@/stores/auth.store";
import { MovementType, type StockMovement } from "@/domain/inventory/types";
import type { ProductWithCategory } from "@/domain/products/types";

import { InventoryKpiCards } from "@/components/inventory/inventory-kpi-cards";
import { InventoryFilter } from "@/components/inventory/inventory-filter";
import { InventoryHistoryTable } from "@/components/inventory/inventory-history-table";
import { StockAdjustmentDialog } from "@/components/inventory/stock-adjustment-dialog";

const MOVEMENT_TYPE_LABELS: Record<
  MovementType,
  { label: string; isAddition: boolean; color: string }
> = {
  [MovementType.INITIAL]: { label: "Stok Awal", isAddition: true, color: "text-blue-600 bg-blue-500/10 border-blue-500/20" },
  [MovementType.PURCHASE]: { label: "Pembelian / Masuk", isAddition: true, color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20" },
  [MovementType.SALE]: { label: "Penjualan Kasir", isAddition: false, color: "text-violet-600 bg-violet-500/10 border-violet-500/20" },
  [MovementType.RETURN]: { label: "Retur Pelanggan", isAddition: true, color: "text-amber-600 bg-amber-500/10 border-amber-500/20" },
  [MovementType.ADJUSTMENT_IN]: { label: "Koreksi Tambah (+)", isAddition: true, color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20" },
  [MovementType.ADJUSTMENT_OUT]: { label: "Koreksi Kurang (-)", isAddition: false, color: "text-rose-600 bg-rose-500/10 border-rose-500/20" },
  [MovementType.DAMAGE]: { label: "Barang Rusak", isAddition: false, color: "text-red-600 bg-red-500/10 border-red-500/20" },
  [MovementType.LOSS]: { label: "Barang Hilang / Selisih", isAddition: false, color: "text-orange-600 bg-orange-500/10 border-orange-500/20" },
};

export default function InventoryPage() {
  const session = useAuthStore((state) => state.session);

  const [products, setProducts] = React.useState<ProductWithCategory[]>([]);
  const [movements, setMovements] = React.useState<StockMovement[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [selectedType, setSelectedType] = React.useState<string>("all");

  const [isAdjustModalOpen, setIsAdjustModalOpen] = React.useState(false);
  const [selectedProdId, setSelectedProdId] = React.useState<string>("");

  // Debounce search query untuk menghemat API Request
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetching data tunggal
  const fetchInventoryData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const [prodResult, moveResult] = await Promise.all([
        productService.getProducts({ pageSize: 100 }),
        inventoryService.getMovements({
          search: debouncedSearch.trim() || undefined,
          type: selectedType !== "all" ? (selectedType as MovementType) : undefined,
        }),
      ]);

      setProducts(prodResult.data);
      setMovements(moveResult.data);
    } catch (err) {
      toast.error("Gagal memuat data inventori");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, selectedType]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchInventoryData();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchInventoryData]);

  const handleOpenModal = React.useCallback((prodId?: number) => {
    if (prodId) {
      setSelectedProdId(prodId.toString());
    } else if (products.length > 0) {
      setSelectedProdId(products[0].id.toString());
    }
    setIsAdjustModalOpen(true);
  }, [products]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stok & Mutasi Inventori"
        description="Pantau posisi stok, kelola koreksi stok masuk/keluar, dan audit seluruh pergerakan barang."
        breadcrumbs={[{ label: "Stok & Mutasi" }]}
        actions={
          <Button
            size="sm"
            onClick={() => handleOpenModal()}
            className="gap-1.5 font-semibold"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Koreksi / Sesuaikan Stok</span>
          </Button>
        }
      />

      <InventoryKpiCards products={products} />

      <div className="space-y-3">
        <InventoryFilter
          search={search}
          onSearchChange={setSearch}
          selectedType={selectedType}
          onTypeChange={setSelectedType}
          movementTypeLabels={MOVEMENT_TYPE_LABELS}
        />

        <InventoryHistoryTable
          movements={movements}
          isLoading={isLoading}
          onOpenAdjustmentModal={() => handleOpenModal()}
          movementTypeLabels={MOVEMENT_TYPE_LABELS}
        />
      </div>

      <StockAdjustmentDialog
        isOpen={isAdjustModalOpen}
        onOpenChange={setIsAdjustModalOpen}
        products={products}
        initialProdId={selectedProdId}
        userId={session?.userId}
        onSuccess={fetchInventoryData}
      />
    </div>
  );
}