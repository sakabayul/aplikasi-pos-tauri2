"use client";

import { Plus, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";

import { useProducts } from "@/hooks/use-products";
import { ProductFilterBar } from "@/components/products/product-filter-bar";
import { ProductTable } from "@/components/products/product-table";
import { ProductFormModal } from "@/components/products/product-form-modal";
import { CategoryManageModal } from "@/components/products/category-manage-modal";


export default function ProductsPage() {
  const p = useProducts();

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
              onClick={() => p.setIsCategoryModalOpen(true)}
              className="gap-1.5"
            >
              <Layers className="h-4 w-4" />
              <span>Kelola Kategori</span>
            </Button>
            <Button size="sm" onClick={p.openCreateModal} className="gap-1.5 font-semibold">
              <Plus className="h-4 w-4" />
              <span>Tambah Produk</span>
            </Button>
          </div>
        }
      />

      <ProductFilterBar
        search={p.search}
        onSearchChange={p.setSearch}
        selectedCategoryId={p.selectedCategoryId}
        onCategoryChange={p.setSelectedCategoryId}
        categories={p.categories}
        lowStockOnly={p.lowStockOnly}
        onToggleLowStock={() => p.setLowStockOnly(!p.lowStockOnly)}
      />

      <ProductTable
        isLoading={p.isLoading}
        products={p.products}
        formatRupiah={p.formatRupiah}
        onEdit={p.openEditModal}
        onDelete={(id) => p.setDeleteProductId(id)}
        onOpenCreate={p.openCreateModal}
      />

      <ProductFormModal
        isOpen={p.isProductModalOpen}
        onOpenChange={p.setIsProductModalOpen}
        editingProduct={p.editingProduct}
        categories={p.categories}
        sku={p.sku}
        onSkuChange={p.setSku}
        barcode={p.barcode}
        onBarcodeChange={p.setBarcode}
        name={p.name}
        onNameChange={p.setName}
        formCategoryId={p.formCategoryId}
        onCategoryChange={p.setFormCategoryId}
        unit={p.unit}
        onUnitChange={p.setUnit}
        costPrice={p.costPrice}
        onCostPriceChange={p.setCostPrice}
        sellingPrice={p.sellingPrice}
        onSellingPriceChange={p.setSellingPrice}
        stock={p.stock}
        onStockChange={p.setStock}
        minStock={p.minStock}
        onMinStockChange={p.setMinStock}
        isSaving={p.isSaving}
        onSubmit={p.handleSaveProduct}
      />

      <CategoryManageModal
        isOpen={p.isCategoryModalOpen}
        onOpenChange={p.setIsCategoryModalOpen}
        categories={p.categories}
        newCatName={p.newCatName}
        onNewCatNameChange={p.setNewCatName}
        newCatDesc={p.newCatDesc}
        onNewCatDescChange={p.setNewCatDesc}
        isSavingCat={p.isSavingCat}
        onSubmit={p.handleCreateCategory}
      />

      <ConfirmDialog
        open={p.deleteProductId !== null}
        onOpenChange={(open) => !open && p.setDeleteProductId(null)}
        title="Nonaktifkan Produk?"
        description="Produk ini akan dinonaktifkan dan disembunyikan dari transaksi POS kasir. Riwayat transaksi sebelumnya tetap aman."
        confirmLabel="Nonaktifkan"
        variant="destructive"
        onConfirm={p.handleDeleteProduct}
      />
    </div>
  );
}