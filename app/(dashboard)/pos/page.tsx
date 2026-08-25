"use client";

import * as React from "react";
import {
  Search,
  Barcode,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Banknote,
  CheckCircle2,
  Receipt,
  Loader2,
  Package,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { ReceiptPreviewDialog } from "@/components/pos/receipt-preview-dialog";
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

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function POSPage() {
  const session = useAuthStore((state) => state.session);

  // Cart store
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

  // Products & Categories & Customers state
  const [products, setProducts] = React.useState<ProductWithCategory[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [barcodeInput, setBarcodeInput] = React.useState("");
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<number | null>(null);

  // Payment Modal State
  const [isPaymentOpen, setIsPaymentOpen] = React.useState(false);
  const [cashReceived, setCashReceived] = React.useState<number>(0);
  const [isProcessing, setIsProcessing] = React.useState(false);

  // Success Dialog State
  const [completedTx, setCompletedTx] = React.useState<{
    transactionId: number;
    invoiceNumber: string;
    total: number;
    cashReceived: number;
    change: number;
  } | null>(null);

  // Receipt Preview State
  const [previewReceipt, setPreviewReceipt] = React.useState<ReceiptData | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = React.useState(false);

  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const barcodeInputRef = React.useRef<HTMLInputElement>(null);

  const openPaymentModal = React.useCallback(() => {
    const total = getTotal();
    setCashReceived(total);
    setIsPaymentOpen(true);
  }, [getTotal]);

  const refreshCatalog = React.useCallback(async () => {
    try {
      const [catList, prodResult] = await Promise.all([
        categoryService.getCategories(),
        productService.getProducts({
          search: search.trim() || undefined,
          categoryId: selectedCategoryId ?? undefined,
          pageSize: 100,
        }),
      ]);
      setCategories(catList);
      setProducts(prodResult.data);
    } catch (err) {
      toast.error("Gagal memuat katalog produk");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [search, selectedCategoryId]);

  React.useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [catList, prodResult, custList] = await Promise.all([
          categoryService.getCategories(),
          productService.getProducts({
            search: search.trim() || undefined,
            categoryId: selectedCategoryId ?? undefined,
            pageSize: 100,
          }),
          customerService.getCustomers({ pageSize: 100 }),
        ]);
        if (!active) return;
        setCategories(catList);
        setProducts(prodResult.data);
        setCustomers(custList.data);
      } catch (err) {
        if (!active) return;
        toast.error("Gagal memuat data POS");
        console.error(err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [search, selectedCategoryId]);

  // Global Keyboard Shortcuts (PRD 11)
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

  // Barcode Auto-Add on Enter
  const handleBarcodeSubmit = (e: React.FormEvent) => {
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
  };

  const handleCheckout = async (e: React.FormEvent) => {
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

      // Success
      setCompletedTx({
        transactionId: Number(res.data.transactionId),
        invoiceNumber: res.data.invoiceNumber,
        total,
        cashReceived,
        change: cashReceived - total,
      });

      setIsPaymentOpen(false);
      clearCart();
      refreshCatalog(); // Refresh stocks
      toast.success("Transaksi berhasil diselesaikan!");
    } catch (err) {
      toast.error("Terjadi kesalahan saat memproses transaksi.");
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenReceiptPreview = async () => {
    if (!completedTx) return;
    try {
      const fullTx = await transactionService.getTransactionById(completedTx.transactionId);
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
  };

  const totalAmount = getTotal();
  const subtotalAmount = getSubtotal();
  const changeAmount = Math.max(0, cashReceived - totalAmount);

  // Quick denomination suggestions
  const getQuickCashOptions = (total: number) => {
    const list = [total];
    const bases = [10000, 20000, 50000, 100000, 200000, 500000];
    for (const b of bases) {
      if (b > total && !list.includes(b)) {
        list.push(b);
      }
    }
    // Round to nearest 50.000 / 100.000
    const next50k = Math.ceil(total / 50000) * 50000;
    if (next50k > total && !list.includes(next50k)) list.push(next50k);
    const next100k = Math.ceil(total / 100000) * 100000;
    if (next100k > total && !list.includes(next100k)) list.push(next100k);

    return list.slice(0, 5);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
      {/* ─── Left Side: Product Catalog ──────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 bg-card rounded-2xl border border-border/60 shadow-xs overflow-hidden">
        {/* Search & Barcode Bar */}
        <div className="p-4 border-b border-border/50 space-y-3 bg-muted/20">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                ref={searchInputRef}
                placeholder="Cari produk (F2)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9 bg-background"
              />
            </div>

            {/* Barcode Scanner Input */}
            <form onSubmit={handleBarcodeSubmit} className="relative">
              <Barcode className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                ref={barcodeInputRef}
                placeholder="Scan barcode / Enter..."
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                className="pl-9 h-9 bg-background font-mono text-xs"
              />
            </form>
          </div>

          {/* Categories Tab Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <Button
              variant={selectedCategoryId === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategoryId(null)}
              className="h-7 px-3 rounded-full text-xs shrink-0"
            >
              Semua
            </Button>
            {categories.map((c) => (
              <Button
                key={c.id}
                variant={selectedCategoryId === c.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategoryId(c.id)}
                className="h-7 px-3 rounded-full text-xs shrink-0"
              >
                {c.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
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
                    onClick={() => {
                      if (!isOutOfStock) {
                        addItem(p, 1);
                        toast.success(`${p.name} ditambahkan`);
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

      {/* ─── Right Side: Cart Panel ──────────────────────────────────────── */}
      <div className="w-full lg:w-96 flex flex-col bg-card rounded-2xl border border-border/60 shadow-xs overflow-hidden shrink-0">
        {/* Cart Header */}
        <div className="p-4 border-b border-border/50 space-y-2.5 bg-muted/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-primary" />
              <h3 className="font-bold text-base">Keranjang</h3>
              <Badge variant="secondary" className="font-mono text-xs">
                {getTotalItems()} item
              </Badge>
            </div>
            {cartItems.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearCart}
                className="h-8 px-2 text-destructive hover:bg-destructive/10 text-xs"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Kosongkan
              </Button>
            )}
          </div>

          {/* Customer Selection */}
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground shrink-0" />
            <Select
              value={customerId ? String(customerId) : "guest"}
              onValueChange={(val) => setCustomerId(val === "guest" ? null : Number(val))}
            >
              <SelectTrigger className="h-8 text-xs bg-background">
                <SelectValue placeholder="Pilih Pelanggan (Umum/Guest)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="guest">Pelanggan Umum (Guest)</SelectItem>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.name} {c.phone ? `(${c.phone})` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6 text-muted-foreground">
              <ShoppingCart className="h-10 w-10 opacity-30 mb-2" />
              <p className="text-sm font-medium">Keranjang masih kosong</p>
              <p className="text-xs mt-1 max-w-[200px]">
                Klik produk pada katalog atau scan barcode untuk menambah belanjaan.
              </p>
            </div>
          ) : (
            cartItems.map((item) => {
              const itemTotal = item.priceAtSale * item.quantity - item.discountAmount;
              return (
                <div
                  key={item.productId}
                  className="flex flex-col p-2.5 rounded-xl border border-border/50 bg-background/60 hover:bg-background transition-colors gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate leading-tight">
                        {item.productName}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                        {formatRupiah(item.priceAtSale)} / pcs
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(item.productId)}
                      className="h-6 w-6 text-muted-foreground hover:text-destructive shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {/* Quantity & Line Total */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/30">
                    <div className="flex items-center border border-border/70 rounded-lg bg-card overflow-hidden">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="h-7 w-7 rounded-none hover:bg-muted"
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <Input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuantity(item.productId, Number(e.target.value))
                        }
                        className="h-7 w-12 border-0 rounded-none text-center font-bold text-xs p-0 focus-visible:ring-0"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="h-7 w-7 rounded-none hover:bg-muted"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>

                    <div className="text-right font-mono font-bold text-sm text-foreground">
                      {formatRupiah(itemTotal)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Financial Summary & Checkout Button */}
        <div className="p-4 border-t border-border/50 bg-muted/20 space-y-3">
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal:</span>
              <span className="font-mono">{formatRupiah(subtotalAmount)}</span>
            </div>

            {/* Transaction Discount Input */}
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Diskon Total (Rp):</span>
              <Input
                type="number"
                min={0}
                value={transactionDiscount === 0 ? "" : transactionDiscount}
                placeholder="0"
                onChange={(e) => setTransactionDiscount(Number(e.target.value))}
                className="h-6 w-28 text-right text-xs font-mono py-0 px-2 bg-background"
              />
            </div>

            <div className="flex justify-between items-baseline pt-2 border-t border-border/50 text-base font-bold text-foreground">
              <span>Total Tagihan:</span>
              <span className="text-xl font-mono text-primary font-extrabold">
                {formatRupiah(totalAmount)}
              </span>
            </div>
          </div>

          <Button
            size="lg"
            onClick={openPaymentModal}
            disabled={cartItems.length === 0}
            className="w-full h-12 text-base font-bold shadow-md gap-2"
          >
            <Banknote className="h-5 w-5" />
            <span>BAYAR (F4)</span>
          </Button>
        </div>
      </div>

      {/* ─── Cash Payment Modal ─────────────────────────────────────────── */}
      <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Pembayaran Tunai (Cash)</DialogTitle>
            <DialogDescription>
              Konfirmasi nominal uang yang diterima dari pelanggan.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCheckout} className="space-y-4 py-2">
            {/* Total Display */}
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-center space-y-1">
              <span className="text-xs text-muted-foreground uppercase font-semibold">
                Total Tagihan
              </span>
              <div className="text-3xl font-extrabold font-mono text-primary">
                {formatRupiah(totalAmount)}
              </div>
            </div>

            {/* Cash Received Input */}
            <div className="space-y-2">
              <Label htmlFor="cashReceived" className="text-sm font-semibold">
                Uang Diterima (Rp) *
              </Label>
              <Input
                id="cashReceived"
                type="number"
                min={0}
                value={cashReceived === 0 ? "" : cashReceived}
                onChange={(e) => setCashReceived(Number(e.target.value))}
                className="text-xl font-mono font-bold h-12 bg-background text-center"
                autoFocus
                required
              />
            </div>

            {/* Quick Denominations */}
            <div className="space-y-1.5">
              <span className="text-xs text-muted-foreground font-medium">
                Pecahan Cepat:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {getQuickCashOptions(totalAmount).map((denom, i) => (
                  <Button
                    key={i}
                    type="button"
                    variant={cashReceived === denom ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCashReceived(denom)}
                    className="h-8 px-2.5 text-xs font-mono font-semibold"
                  >
                    {denom === totalAmount ? "Uang Pas" : formatRupiah(denom)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Change Display */}
            <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60 flex items-center justify-between">
              <span className="font-semibold text-sm">Kembalian:</span>
              <span
                className={`font-mono text-lg font-bold ${
                  cashReceived < totalAmount
                    ? "text-destructive"
                    : "text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {cashReceived < totalAmount
                  ? "Uang Kurang"
                  : formatRupiah(changeAmount)}
              </span>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsPaymentOpen(false)}
                disabled={isProcessing}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isProcessing || cashReceived < totalAmount}
                className="font-bold gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Selesaikan Transaksi
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ─── Transaction Completed Dialog ───────────────────────────────── */}
      <Dialog open={completedTx !== null} onOpenChange={() => setCompletedTx(null)}>
        <DialogContent className="sm:max-w-md text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 mb-2">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <DialogTitle className="text-xl font-bold">
            Transaksi Berhasil!
          </DialogTitle>
          <DialogDescription className="font-mono text-xs">
            No. Invoice: <span className="font-bold text-foreground">{completedTx?.invoiceNumber}</span>
          </DialogDescription>

          <div className="my-4 p-4 rounded-xl bg-muted/30 border border-border/50 space-y-2 text-sm text-left">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Belanja:</span>
              <span className="font-mono font-semibold">
                {formatRupiah(completedTx?.total ?? 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Uang Diterima:</span>
              <span className="font-mono font-semibold">
                {formatRupiah(completedTx?.cashReceived ?? 0)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-border/40 text-base font-bold">
              <span>Kembalian:</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">
                {formatRupiah(completedTx?.change ?? 0)}
              </span>
            </div>
          </div>

          <DialogFooter className="sm:justify-center gap-2">
            <Button
              variant="outline"
              onClick={handleOpenReceiptPreview}
              className="gap-1.5 font-semibold"
            >
              <Receipt className="h-4 w-4" />
              <span>Cetak Struk</span>
            </Button>
            <Button
              onClick={() => setCompletedTx(null)}
              className="font-bold gap-1.5"
            >
              <Plus className="h-4 w-4" />
              <span>Transaksi Baru</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Receipt Preview & Print Dialog ─────────────────────────────── */}
      <ReceiptPreviewDialog
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        receiptData={previewReceipt}
      />
    </div>
  );
}
