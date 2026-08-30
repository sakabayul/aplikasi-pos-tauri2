import * as React from "react";
import { toast } from "sonner";
import { productService } from "@/services/products/product.service";
import { categoryService } from "@/services/products/category.service";
import type {
  ProductWithCategory,
  Category,
  CreateProductInput,
} from "@/domain/products/types";

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function useProducts() {
  const [products, setProducts] = React.useState<ProductWithCategory[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  // Filters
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

  // Fetch Categories
  const fetchCategories = React.useCallback(async () => {
    try {
      const catList = await categoryService.getCategories();
      setCategories(catList);
      return catList;
    } catch (err) {
      toast.error("Gagal memuat data kategori");
      console.error(err);
      return [];
    }
  }, []);

  // Fetch Products with Debounce Support & Race-Condition Guard
  React.useEffect(() => {
    let isCancelled = false;

    const timer = setTimeout(() => {
      async function loadData() {
        try {
          // Sync categories initially
          fetchCategories();

          const prodResult = await productService.getProducts({
            search: search.trim() || undefined,
            categoryId: selectedCategoryId !== "all" ? Number(selectedCategoryId) : undefined,
            lowStockOnly,
          });

          if (!isCancelled) {
            setProducts(prodResult.data);
            setIsLoading(false);
          }
        } catch (err) {
          if (!isCancelled) {
            toast.error("Gagal memuat data produk");
            console.error(err);
            setIsLoading(false);
          }
        }
      }

      loadData();
    }, 0); // Debounce delay 300ms

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [search, selectedCategoryId, lowStockOnly, fetchCategories]);

  const refreshProducts = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const prodResult = await productService.getProducts({
        search: search.trim() || undefined,
        categoryId: selectedCategoryId !== "all" ? Number(selectedCategoryId) : undefined,
        lowStockOnly,
      });
      setProducts(prodResult.data);
    } catch (err) {
      toast.error("Gagal memperbarui data produk");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [search, selectedCategoryId, lowStockOnly]);

  const openCreateModal = React.useCallback(() => {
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
  }, [categories]);

  const openEditModal = React.useCallback((p: ProductWithCategory) => {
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
  }, []);

  const handleSaveProduct = React.useCallback(async (e: React.FormEvent) => {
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
      refreshProducts();
    } catch (err) {
      toast.error("Terjadi kesalahan saat menyimpan produk.");
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  }, [sku, name, costPrice, sellingPrice, stock, minStock, barcode, description, formCategoryId, unit, editingProduct, refreshProducts]);

  const handleDeleteProduct = React.useCallback(async () => {
    if (!deleteProductId) return;
    try {
      const res = await productService.deleteProduct(deleteProductId);
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      toast.success("Produk dinonaktifkan.");
      setDeleteProductId(null);
      refreshProducts();
    } catch (err) {
      toast.error("Gagal menghapus produk.");
      console.error(err);
    }
  }, [deleteProductId, refreshProducts]);

  const handleCreateCategory = React.useCallback(async (e: React.FormEvent) => {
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
      fetchCategories();
    } catch (err) {
      toast.error("Gagal menambah kategori.");
      console.error(err);
    } finally {
      setIsSavingCat(false);
    }
  }, [newCatName, newCatDesc, fetchCategories]);

  return {
    products,
    categories,
    isLoading,
    search,
    selectedCategoryId,
    lowStockOnly,
    isProductModalOpen,
    isCategoryModalOpen,
    editingProduct,
    deleteProductId,
    sku,
    barcode,
    name,
    description,
    formCategoryId,
    costPrice,
    sellingPrice,
    stock,
    minStock,
    unit,
    isSaving,
    newCatName,
    newCatDesc,
    isSavingCat,
    setSearch,
    setSelectedCategoryId,
    setLowStockOnly,
    setIsProductModalOpen,
    setIsCategoryModalOpen,
    setDeleteProductId,
    setSku,
    setBarcode,
    setName,
    setDescription,
    setFormCategoryId,
    setCostPrice,
    setSellingPrice,
    setStock,
    setMinStock,
    setUnit,
    setNewCatName,
    setNewCatDesc,
    openCreateModal,
    openEditModal,
    handleSaveProduct,
    handleDeleteProduct,
    handleCreateCategory,
    formatRupiah,
  };
}