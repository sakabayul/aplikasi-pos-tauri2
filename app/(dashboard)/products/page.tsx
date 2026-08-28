"use client";

import * as React from "react";
import {
  Plus,
  Search,
  AlertTriangle,
  Edit2,
  Trash2,
  Package,
  Layers,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { LoadingState } from "@/components/feedback/loading-state";
import { productService } from "@/services/products/product.service";
import { categoryService } from "@/services/products/category.service";
import type {
  ProductWithCategory,
  Category,
  CreateProductInput,
} from "@/domain/products/types";
import { CurrencyInput } from "@/components/forms/currency-input";
import { QuantityInput } from "@/components/forms/quantity-input";


function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ProductsPage() {
  const [products, setProducts] = React.useState<ProductWithCategory[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<string>("all");
  const [lowStockOnly, setLowStockOnly] = React.useState(false);

  // Dialog States
  const [isProductModalOpen, setIsProductModalOpen] = React.useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState<ProductWithCategory | null>(null);
  const [deleteProductId, setDeleteProductId] = React.useState<number | null>(null);

  // Form States for Product
  const [sku, setSku] = React.useState("");
  const [barcode, setBarcode] = React.useState("");
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [formCategoryId, setFormCategoryId] = React.useState<string>("");
  const [costPrice, setCostPrice] = React.useState<number>(0);
  const [sellingPrice, setSellingPrice] = React.useState<number>(0);
  const [stock, setStock] = React.useState<number>(0);
  const [minStock, setMinStock] = React.useState<number>(5);
  const [unit, setUnit] = React.useState("pcs");
  const [isSaving, setIsSaving] = React.useState(false);

  // Form State for Category
  const [newCatName, setNewCatName] = React.useState("");
  const [newCatDesc, setNewCatDesc] = React.useState("");
  const [isSavingCat, setIsSavingCat] = React.useState(false);

  const refreshData = React.useCallback(async () => {
    try {
      const catList = await categoryService.getCategories();
      setCategories(catList);

      const prodResult = await productService.getProducts({
        search: search.trim() || undefined,
        categoryId: selectedCategoryId !== "all" ? Number(selectedCategoryId) : undefined,
        lowStockOnly,
      });
      setProducts(prodResult.data);
    } catch (err) {
      toast.error("Gagal memuat data produk");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [search, selectedCategoryId, lowStockOnly]);

  React.useEffect(() => {
    let active = true;
    async function init() {
      try {
        const catList = await categoryService.getCategories();
        if (!active) return;
        setCategories(catList);

        const prodResult = await productService.getProducts({
          search: search.trim() || undefined,
          categoryId: selectedCategoryId !== "all" ? Number(selectedCategoryId) : undefined,
          lowStockOnly,
        });
        if (!active) return;
        setProducts(prodResult.data);
      } catch (err) {
        if (!active) return;
        toast.error("Gagal memuat data produk");
        console.error(err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [search, selectedCategoryId, lowStockOnly]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setSku(`SKU-${Date.now().toString().slice(-4)}`);
    setBarcode("");
    setName("");
    setDescription("");
    setFormCategoryId(categories[0]?.id.toString() ?? "");
    setCostPrice(0);
    setSellingPrice(0);
    setStock(1);
    setMinStock(5);
    setUnit("pcs");
    setIsProductModalOpen(true);
  };

  const openEditModal = (p: ProductWithCategory) => {
    setEditingProduct(p);
    setSku(p.sku);
    setBarcode(p.barcode ?? "");
    setName(p.name);
    setDescription(p.description ?? "");
    setFormCategoryId(p.categoryId ? p.categoryId.toString() : "");
    setCostPrice(p.costPrice);
    setSellingPrice(p.sellingPrice);
    setStock(p.stock);
    setMinStock(p.minStock);
    setUnit(p.unit);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !name.trim()) {
      toast.error("SKU dan Nama Produk wajib diisi.");
      return;
    }
    if (costPrice < 0 || sellingPrice < 0 || stock < 0 || minStock < 0) {
      toast.error("Nilai harga dan stok tidak boleh negatif.");
      return;
    }

    setIsSaving(true);
    try {
      const payload: CreateProductInput = {
        sku: sku.trim(),
        barcode: barcode.trim() || null,
        name: name.trim(),
        description: description.trim() || null,
        categoryId: formCategoryId ? Number(formCategoryId) : null,
        costPrice: Math.round(costPrice),
        sellingPrice: Math.round(sellingPrice),
        stock: Math.round(stock),
        minStock: Math.round(minStock),
        unit: unit.trim() || "pcs",
      };

      if (editingProduct) {
        const res = await productService.updateProduct(editingProduct.id, payload);
        if (!res.success) {
          toast.error(res.error);
          return;
        }
        toast.success("Produk berhasil diperbarui.");
      } else {
        const res = await productService.createProduct(payload);
        if (!res.success) {
          toast.error(res.error);
          return;
        }
        toast.success("Produk baru berhasil ditambahkan.");
      }

      setIsProductModalOpen(false);
      refreshData();
    } catch (err) {
      toast.error("Terjadi kesalahan saat menyimpan produk.");
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteProductId) return;
    try {
      const res = await productService.deleteProduct(deleteProductId);
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      toast.success("Produk dinonaktifkan.");
      refreshData();
    } catch (err) {
      toast.error("Gagal menghapus produk.");
      console.error(err);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      toast.error("Nama kategori wajib diisi.");
      return;
    }

    setIsSavingCat(true);
    try {
      const res = await categoryService.createCategory({
        name: newCatName.trim(),
        description: newCatDesc.trim() || null,
      });

      if (!res.success) {
        toast.error(res.error);
        return;
      }

      toast.success("Kategori berhasil ditambahkan.");
      setNewCatName("");
      setNewCatDesc("");
      const updatedCats = await categoryService.getCategories();
      setCategories(updatedCats);
    } catch (err) {
      toast.error("Gagal menambah kategori.");
      console.error(err);
    } finally {
      setIsSavingCat(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Produk & Kategori"
        description="Kelola master data produk, harga, batas minimum stok, dan kategori toko."
        breadcrumbs={[{ label: "Produk & Kategori" }]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCategoryModalOpen(true)}
              className="gap-1.5"
            >
              <Layers className="h-4 w-4" />
              <span>Kelola Kategori</span>
            </Button>
            <Button size="sm" onClick={openCreateModal} className="gap-1.5 font-semibold">
              <Plus className="h-4 w-4" />
              <span>Tambah Produk</span>
            </Button>
          </div>
        }
      />

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-card p-4 rounded-xl border border-border/60 shadow-xs">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama produk, SKU, atau barcode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select
            value={selectedCategoryId}
            onValueChange={setSelectedCategoryId}
          >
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
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className="gap-1.5 shrink-0"
          >
            <AlertTriangle className="h-4 w-4" />
            <span>Stok Menipis</span>
          </Button>
        </div>
      </div>

      {/* Products Table */}
      <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
        {isLoading ? (
          <LoadingState message="Memuat daftar produk..." />
        ) : products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="Tidak ada produk ditemukan"
            description="Belum ada produk yang sesuai dengan kriteria pencarian atau filter Anda."
            actionLabel="Tambah Produk Baru"
            onAction={openCreateModal}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="w-27.5">SKU</TableHead>
                <TableHead>Nama Produk</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead className="text-right">Harga Beli</TableHead>
                <TableHead className="text-right">Harga Jual</TableHead>
                <TableHead className="text-center">Stok</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => {
                const isLow = p.stock <= p.minStock;
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs font-semibold text-muted-foreground">
                      {p.sku}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground">{p.name}</div>
                      {p.barcode && (
                        <div className="text-[11px] text-muted-foreground font-mono">
                          Barcode: {p.barcode}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {p.category?.name ? (
                        <Badge variant="secondary" className="font-normal">
                          {p.category.name}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs">
                      {formatRupiah(p.costPrice)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm font-semibold">
                      {formatRupiah(p.sellingPrice)}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="font-semibold text-sm">
                          {p.stock} {p.unit}
                        </span>
                        {isLow && (
                          <Badge variant="warning" className="text-[10px] px-1.5 py-0">
                            Min: {p.minStock}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {p.isActive ? (
                        <Badge variant="success" className="text-[10px]">
                          Aktif
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">
                          Nonaktif
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => openEditModal(p)}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setDeleteProductId(p.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Create / Edit Product Modal */}
      <Dialog open={isProductModalOpen} onOpenChange={setIsProductModalOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Edit Data Produk" : "Tambah Produk Baru"}
            </DialogTitle>
            <DialogDescription>
              Lengkapi informasi produk, harga beli, harga jual, dan stok awal di bawah ini.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProduct} className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="sku">SKU (Kode Unik) *</Label>
                <Input
                  id="sku"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="Contoh: SKU-001"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="barcode">Barcode (Opsional)</Label>
                <Input
                  id="barcode"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="Scan barcode / nomor"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="name">Nama Produk *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Indomie Goreng Original 85g"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="category">Kategori</Label>
                <Select
                  value={formCategoryId}
                  onValueChange={setFormCategoryId}
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id.toString()}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="unit">Satuan</Label>
                <Input
                  id="unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="pcs, botol, kg, pack"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="costPrice">Harga Beli / Pokok (Rp) *</Label>
                <CurrencyInput
                  id="costPrice"
                  value={costPrice}
                  onValueChange={(value) => setCostPrice(value)}
                  placeholder="0"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sellingPrice">Harga Jual (Rp) *</Label>
                <CurrencyInput
                  id="sellingPrice"
                  value={sellingPrice}
                  onValueChange={(value) => setSellingPrice(value)}
                  placeholder="0"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="stock">Stok Awal</Label>
                <QuantityInput
                  id="stock"
                  value={stock}
                  min={0}
                  onValueChange={(newQty) => setStock(newQty)}
                  placeholder="0"
                  disabled={Boolean(editingProduct)}
                />
                {editingProduct && (
                  <p className="text-[11px] text-muted-foreground">
                    Gunakan menu Stok & Mutasi untuk mengubah stok produk yang sudah ada.
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="minStock">Batas Minimum Stok Alert</Label>
                <QuantityInput
                  id="minStock"
                  value={minStock}
                  min={0}
                  onValueChange={(value) => setMinStock(value)}
                  placeholder="0"
                />
              </div>
            </div>

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsProductModalOpen(false)}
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
                  "Simpan Produk"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Category Management Modal */}
      <Dialog open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Kelola Kategori Produk</DialogTitle>
            <DialogDescription>
              Daftar kategori produk toko retail.
            </DialogDescription>
          </DialogHeader>

          {/* New Category Form */}
          <form onSubmit={handleCreateCategory} className="space-y-3 pb-3 border-b border-border/50">
            <div className="space-y-1.5">
              <Label htmlFor="catName">Nama Kategori Baru</Label>
              <Input
                id="catName"
                placeholder="Contoh: Elektronik, Bumbu Dapur"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="catDesc">Deskripsi (Opsional)</Label>
              <Input
                id="catDesc"
                placeholder="Keterangan kategori"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
              />
            </div>
            <Button type="submit" size="sm" disabled={isSavingCat} className="w-full">
              {isSavingCat ? "Menambahkan..." : "Tambah Kategori"}
            </Button>
          </form>

          {/* Categories List */}
          <div className="max-h-60 overflow-y-auto space-y-1 py-1">
            <p className="text-xs font-semibold text-muted-foreground mb-2">Kategori Terdaftar:</p>
            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between p-2 rounded-lg bg-muted/30 border border-border/40 text-sm"
              >
                <div>
                  <p className="font-medium">{c.name}</p>
                  {c.description && (
                    <p className="text-xs text-muted-foreground">{c.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCategoryModalOpen(false)}
            >
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete / Deactivate Confirmation */}
      <ConfirmDialog
        open={deleteProductId !== null}
        onOpenChange={(open) => !open && setDeleteProductId(null)}
        title="Nonaktifkan Produk?"
        description="Produk ini akan dinonaktifkan dan disembunyikan dari transaksi POS kasir. Riwayat transaksi sebelumnya tetap aman."
        confirmLabel="Nonaktifkan"
        variant="destructive"
        onConfirm={handleDeleteProduct}
      />
    </div>
  );
}
