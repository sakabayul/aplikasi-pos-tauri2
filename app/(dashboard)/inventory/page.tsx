"use client";

import * as React from "react";
import {
  Boxes,
  PlusCircle,
  Search,
  AlertTriangle,
  Package,
  History,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { productService } from "@/services/products/product.service";
import { inventoryService } from "@/services/inventory/inventory.service";
import { useAuthStore } from "@/stores/auth.store";
import { MovementType, type StockMovement } from "@/domain/inventory/types";
import type { ProductWithCategory } from "@/domain/products/types";

const MOVEMENT_TYPE_LABELS: Record<MovementType, { label: string; isAddition: boolean; color: string }> = {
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
  const [selectedType, setSelectedType] = React.useState<string>("all");

  // Adjustment Modal State
  const [isAdjustModalOpen, setIsAdjustModalOpen] = React.useState(false);
  const [selectedProdId, setSelectedProdId] = React.useState<string>("");
  const [adjustType, setAdjustType] = React.useState<MovementType>(MovementType.ADJUSTMENT_IN);
  const [quantity, setQuantity] = React.useState<number>(1);
  const [reason, setReason] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);

  const refreshData = React.useCallback(async () => {
    try {
      const prodResult = await productService.getProducts({ pageSize: 100 });
      setProducts(prodResult.data);

      const moveResult = await inventoryService.getMovements({
        search: search.trim() || undefined,
        type: selectedType !== "all" ? (selectedType as MovementType) : undefined,
      });
      setMovements(moveResult.data);
    } catch (err) {
      toast.error("Gagal memuat data inventori");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [search, selectedType]);

  React.useEffect(() => {
    let active = true;
    async function init() {
      try {
        const prodResult = await productService.getProducts({ pageSize: 100 });
        if (!active) return;
        setProducts(prodResult.data);

        const moveResult = await inventoryService.getMovements({
          search: search.trim() || undefined,
          type: selectedType !== "all" ? (selectedType as MovementType) : undefined,
        });
        if (!active) return;
        setMovements(moveResult.data);
      } catch (err) {
        if (!active) return;
        toast.error("Gagal memuat data inventori");
        console.error(err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [search, selectedType]);

  // Inventory KPI counts
  const totalProducts = products.length;
  const totalStockItems = products.reduce((sum, p) => sum + p.stock, 0);
  const lowStockCount = products.filter((p) => p.stock <= p.minStock && p.stock > 0).length;
  const outOfStockCount = products.filter((p) => p.stock <= 0).length;

  const currentSelectedProduct = products.find((p) => p.id === Number(selectedProdId));

  const openAdjustmentModal = (prodId?: number) => {
    if (prodId) {
      setSelectedProdId(prodId.toString());
    } else if (products.length > 0) {
      setSelectedProdId(products[0].id.toString());
    }
    setAdjustType(MovementType.ADJUSTMENT_IN);
    setQuantity(1);
    setReason("");
    setIsAdjustModalOpen(true);
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProdId) {
      toast.error("Pilih produk yang akan disesuaikan.");
      return;
    }
    if (quantity <= 0) {
      toast.error("Jumlah harus lebih besar dari 0.");
      return;
    }
    if (!reason.trim()) {
      toast.error("Alasan penyesuaian wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await inventoryService.adjustStock({
        productId: Number(selectedProdId),
        type: adjustType,
        quantity: Math.round(quantity),
        reason: reason.trim(),
        userId: session?.userId,
      });

      if (!res.success) {
        toast.error(res.error);
        return;
      }

      toast.success("Mutasi stok berhasil dicatat.");
      setIsAdjustModalOpen(false);
      refreshData();
    } catch (err) {
      toast.error("Terjadi kesalahan saat mencatat penyesuaian stok.");
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stok & Mutasi Inventori"
        description="Pantau posisi stok, kelola koreksi stok masuk/keluar, dan audit seluruh pergerakan barang."
        breadcrumbs={[{ label: "Stok & Mutasi" }]}
        actions={
          <Button
            size="sm"
            onClick={() => openAdjustmentModal()}
            className="gap-1.5 font-semibold"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Koreksi / Sesuaikan Stok</span>
          </Button>
        }
      />

      {/* KPI Cards */}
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

      {/* Filter & History Section */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-card p-4 rounded-xl border border-border/60 shadow-xs">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari mutasi stok (nama produk, SKU, alasan)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Semua Tipe Mutasi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Tipe Mutasi</SelectItem>
                {Object.entries(MOVEMENT_TYPE_LABELS).map(([key, value]) => (
                  <SelectItem key={key} value={key}>
                    {value.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Movements History Table */}
        <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-border/50 flex items-center justify-between bg-muted/20">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-semibold text-sm">Riwayat & Log Mutasi Stok</h2>
            </div>
            <span className="text-xs text-muted-foreground">
              Menampilkan {movements.length} catatan mutasi
            </span>
          </div>

          {isLoading ? (
            <LoadingState message="Memuat riwayat mutasi stok..." />
          ) : movements.length === 0 ? (
            <EmptyState
              icon={History}
              title="Belum ada riwayat mutasi stok"
              description="Mutasi stok otomatis tercatat saat terjadi penjualan, pembelian, atau penyesuaian manual."
              actionLabel="Lakukan Penyesuaian Pertama"
              onAction={() => openAdjustmentModal()}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="w-[160px]">Waktu</TableHead>
                  <TableHead>Produk</TableHead>
                  <TableHead>Tipe Mutasi</TableHead>
                  <TableHead className="text-center">Perubahan</TableHead>
                  <TableHead className="text-center">Sebelum → Sesudah</TableHead>
                  <TableHead>Alasan / Keterangan</TableHead>
                  <TableHead className="text-right">Operator</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movements.map((m) => {
                  const typeConfig = MOVEMENT_TYPE_LABELS[m.type] ?? {
                    label: m.type,
                    isAddition: m.quantity > 0,
                    color: "text-muted-foreground bg-muted border-border",
                  };
                  const isPositive = m.quantity > 0;

                  return (
                    <TableRow key={m.id}>
                      <TableCell className="text-xs text-muted-foreground font-mono">
                        {new Date(m.createdAt).toLocaleString("id-ID", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-foreground">
                          {m.productName ?? `Produk #${m.productId}`}
                        </div>
                        {m.productSku && (
                          <div className="text-[11px] text-muted-foreground font-mono">
                            {m.productSku}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border ${typeConfig.color}`}
                        >
                          {typeConfig.label}
                        </span>
                      </TableCell>
                      <TableCell className="text-center font-mono font-bold text-sm">
                        <span
                          className={
                            isPositive
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                          }
                        >
                          {isPositive ? `+${m.quantity}` : `${m.quantity}`}
                        </span>
                      </TableCell>
                      <TableCell className="text-center font-mono text-xs">
                        <span className="text-muted-foreground">{m.stockBefore}</span>
                        <span className="mx-1 text-muted-foreground">→</span>
                        <span className="font-bold text-foreground">{m.stockAfter}</span>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                        {m.note ?? "-"}
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground font-medium">
                        {m.createdByName ?? "Sistem"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {/* Stock Adjustment Dialog */}
      <Dialog open={isAdjustModalOpen} onOpenChange={setIsAdjustModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Koreksi / Penyesuaian Stok</DialogTitle>
            <DialogDescription>
              Catat perubahan stok fisik barang dengan alasan yang jelas untuk kebutuhan audit.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveAdjustment} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="adjProduct">Pilih Produk *</Label>
              <Select value={selectedProdId} onValueChange={setSelectedProdId}>
                <SelectTrigger id="adjProduct">
                  <SelectValue placeholder="Pilih produk..." />
                </SelectTrigger>
                <SelectContent className="max-h-56">
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.name} ({p.sku}) — Stok: {p.stock} {p.unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {currentSelectedProduct && (
              <div className="p-3 rounded-lg bg-muted/40 border border-border/50 text-xs flex justify-between items-center">
                <span>Stok saat ini:</span>
                <span className="font-bold text-sm">
                  {currentSelectedProduct.stock} {currentSelectedProduct.unit}
                </span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="adjType">Tipe Penyesuaian *</Label>
              <Select
                value={adjustType}
                onValueChange={(val) => setAdjustType(val as MovementType)}
              >
                <SelectTrigger id="adjType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={MovementType.ADJUSTMENT_IN}>
                    Koreksi Tambah (+) — Penemuan stok / koreksi fisik
                  </SelectItem>
                  <SelectItem value={MovementType.PURCHASE}>
                    Pembelian Masuk (+) — Tambahan stok dari supplier
                  </SelectItem>
                  <SelectItem value={MovementType.RETURN}>
                    Retur Pelanggan (+) — Pengembalian barang
                  </SelectItem>
                  <SelectItem value={MovementType.ADJUSTMENT_OUT}>
                    Koreksi Kurang (-) — Koreksi stok fisik berkurang
                  </SelectItem>
                  <SelectItem value={MovementType.DAMAGE}>
                    Barang Rusak (-) — Rusak / kadaluarsa
                  </SelectItem>
                  <SelectItem value={MovementType.LOSS}>
                    Barang Hilang (-) — Selisih opname
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adjQty">Jumlah Kuantitas *</Label>
              <Input
                id="adjQty"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adjReason">Alasan Penyesuaian (Wajib Diisi) *</Label>
              <Input
                id="adjReason"
                placeholder="Contoh: Stok opname bulanan, barang rusak saat kirim..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAdjustModalOpen(false)}
                disabled={isSaving}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSaving} className="font-semibold">
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan Penyesuaian"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
