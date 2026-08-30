import * as React from "react";
import { toast } from "sonner";
import { useCartStore } from "@/stores/cart.store";
import { useAuthStore } from "@/stores/auth.store";
import { productService } from "@/services/products/product.service";
import { categoryService } from "@/services/products/category.service";
import { customerService } from "@/services/customers/customer.service";
import { transactionService } from "@/services/transactions/transaction.service";
import { printingService } from "@/services/printing/printing.service";
import { PaymentMethod } from "@/domain/transactions/types";
import type { ProductWithCategory, Category } from "@/domain/products/types";
import type { Customer } from "@/domain/customers/types";
import type { ReceiptData } from "@/services/printing/receipt.types";
import { formatRupiah } from "@/lib/utils";

export interface CompletedTransaction {
  transactionId: number;
  invoiceNumber: string;
  total: number;
  cashReceived: number;
  change: number;
}

export function usePOS() {
  const session = useAuthStore((state) => state.session);

  // Cart Store State & Actions
  const {
    items: cartItems,
    addItem,
    removeItem,
    updateQuantity,
    transactionDiscount,
    setTransactionDiscount,
    customerId,
    setCustomerId,
    clearCart,
    getSubtotal,
    getTotal,
    getTotalItems,
  } = useCartStore();

  // Catalog State
  const [products, setProducts] = React.useState<ProductWithCategory[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [barcodeInput, setBarcodeInput] = React.useState("");
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<number | null>(null);

  // Modal & Transaction States
  const [isPaymentOpen, setIsPaymentOpen] = React.useState(false);
  const [cashReceived, setCashReceived] = React.useState<number>(0);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [completedTx, setCompletedTx] = React.useState<CompletedTransaction | null>(null);
  const [previewReceipt, setPreviewReceipt] = React.useState<ReceiptData | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = React.useState(false);

  // Input References
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const barcodeInputRef = React.useRef<HTMLInputElement>(null);

  // 1. Fetch Master Data (Categories & Customers)
  React.useEffect(() => {
    let isMounted = true;
    async function loadInitialData() {
      try {
        const [catList, custList] = await Promise.all([
          categoryService.getCategories(),
          customerService.getCustomers({ pageSize: 100 }),
        ]);
        if (isMounted) {
          setCategories(catList);
          setCustomers(custList.data);
        }
      } catch (err) {
        if (isMounted) {
          toast.error("Gagal memuat data pendukung POS");
          console.error(err);
        }
      }
    }
    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch Products dengan Debouncing Terpadu & Cleanup Anti Race Condition
  React.useEffect(() => {
    let isCancelled = false;

    const timer = setTimeout(() => {
      async function executeFetch() {
        try {
          const prodResult = await productService.getProducts({
            search: search.trim() || undefined,
            categoryId: selectedCategoryId ?? undefined,
            pageSize: 100,
          });
          if (!isCancelled) {
            setProducts(prodResult.data);
            setIsLoading(false);
          }
        } catch (err) {
          if (!isCancelled) {
            toast.error("Gagal memuat katalog produk");
            console.error(err);
            setIsLoading(false);
          }
        }
      }

      executeFetch();
    }, 0); // Debounce delay 300ms

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [search, selectedCategoryId]);

  // Refetch Products On-Demand (Manual Trigger)
  const refreshProducts = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const prodResult = await productService.getProducts({
        search: search.trim() || undefined,
        categoryId: selectedCategoryId ?? undefined,
        pageSize: 100,
      });
      setProducts(prodResult.data);
    } catch (err) {
      toast.error("Gagal memuat ulang katalog produk");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [search, selectedCategoryId]);

  // Handlers
  const openPaymentModal = React.useCallback(() => {
    const total = getTotal();
    setCashReceived(total);
    setIsPaymentOpen(true);
  }, [getTotal]);

  // Hotkeys Setup (F2: Search, F4: Payment)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "F4") {
        e.preventDefault();
        if (cartItems.length > 0) {
          openPaymentModal();
        } else {
          toast.warning("Keranjang masih kosong!");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cartItems, openPaymentModal]);

  const handleBarcodeSubmit = React.useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!barcodeInput.trim()) return;

      const matched = products.find(
        (p) =>
          p.barcode?.toLowerCase() === barcodeInput.trim().toLowerCase() ||
          p.sku.toLowerCase() === barcodeInput.trim().toLowerCase()
      );

      if (matched) {
        if (matched.stock <= 0) {
          toast.error(`Stok '${matched.name}' telah habis.`);
        } else {
          addItem(matched, 1);
          toast.success(`Ditambahkan: ${matched.name}`);
        }
        setBarcodeInput("");
      } else {
        toast.error(`Produk dengan barcode '${barcodeInput}' tidak ditemukan.`);
      }
    },
    [barcodeInput, products, addItem]
  );

  const handleAddToCart = React.useCallback(
    (product: ProductWithCategory) => {
      if (product.stock <= 0) {
        toast.error(`Stok '${product.name}' telah habis.`);
        return;
      }
      addItem(product, 1);
      toast.success(`${product.name} ditambahkan`);
    },
    [addItem]
  );

  const handleCheckout = React.useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const total = getTotal();

      if (cashReceived < total) {
        toast.error("Uang tunai yang diterima kurang dari total tagihan.");
        return;
      }

      setIsProcessing(true);
      try {
        const res = await transactionService.checkout({
          cashSessionId: null,
          cashierId: session?.userId ?? 1,
          customerId: customerId ?? null,
          items: cartItems,
          discountAmount: transactionDiscount,
          paymentMethod: PaymentMethod.CASH,
          amountPaid: cashReceived,
        });

        if (!res.success) {
          toast.error(res.error);
          return;
        }

        setCompletedTx({
          transactionId: Number(res.data.transactionId),
          invoiceNumber: res.data.invoiceNumber,
          total,
          cashReceived,
          change: cashReceived - total,
        });

        setIsPaymentOpen(false);
        clearCart();
        refreshProducts();
        toast.success("Transaksi berhasil diselesaikan!");
      } catch (err) {
        toast.error("Terjadi kesalahan saat memproses transaksi.");
        console.error(err);
      } finally {
        setIsProcessing(false);
      }
    },
    [
      getTotal,
      cashReceived,
      session,
      customerId,
      cartItems,
      transactionDiscount,
      clearCart,
      refreshProducts,
    ]
  );

  const handleOpenReceiptPreview = React.useCallback(async () => {
    if (!completedTx) return;
    try {
      const fullTx = await transactionService.getTransactionById(
        completedTx.transactionId
      );
      if (!fullTx) {
        toast.error("Gagal mengambil data struk transaksi.");
        return;
      }
      const receipt = await printingService.buildReceiptData(fullTx);
      setPreviewReceipt(receipt);
      setIsPreviewOpen(true);
    } catch (err) {
      toast.error("Gagal menyiapkan preview struk.");
      console.error(err);
    }
  }, [completedTx]);

  const getQuickCashOptions = React.useCallback((total: number) => {
    const list = [total];
    const bases = [10000, 20000, 50000, 100000, 200000, 500000];
    for (const b of bases) {
      if (b > total && !list.includes(b)) {
        list.push(b);
      }
    }
    const next50k = Math.ceil(total / 50000) * 50000;
    if (next50k > total && !list.includes(next50k)) list.push(next50k);
    const next100k = Math.ceil(total / 100000) * 100000;
    if (next100k > total && !list.includes(next100k)) list.push(next100k);

    return list.slice(0, 5);
  }, []);

  return {
    // States
    products,
    categories,
    customers,
    isLoading,
    search,
    barcodeInput,
    selectedCategoryId,
    cartItems,
    customerId,
    transactionDiscount,
    isPaymentOpen,
    cashReceived,
    isProcessing,
    completedTx,
    previewReceipt,
    isPreviewOpen,

    // Cart Values
    totalItems: getTotalItems(),
    subtotalAmount: getSubtotal(),
    totalAmount: getTotal(),

    // Refs
    searchInputRef,
    barcodeInputRef,

    // State Setters & Handlers
    setSearch,
    setBarcodeInput,
    setSelectedCategoryId,
    setCustomerId,
    setTransactionDiscount,
    setIsPaymentOpen,
    setCashReceived,
    setCompletedTx,
    setIsPreviewOpen,
    handleBarcodeSubmit,
    handleAddToCart,
    handleCheckout,
    handleOpenReceiptPreview,
    getQuickCashOptions,
    openPaymentModal,
    clearCart,
    removeItem,
    updateQuantity,
    formatRupiah,
  };
}