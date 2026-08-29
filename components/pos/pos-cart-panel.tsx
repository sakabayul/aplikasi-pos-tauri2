import * as React from "react";
import { ShoppingCart, Trash2, User, Banknote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CurrencyInput } from "@/components/forms/currency-input";
import { PosCartItem } from "./pos-cart-item";
import type { CartItem } from "@/domain/transactions";
import type { Customer } from "@/domain/customers/types";


interface PosCartPanelProps {
  cartItems: CartItem[];
  customers: Customer[];
  customerId: number | null;
  onCustomerIdChange: (id: number | null) => void;
  transactionDiscount: number;
  onDiscountChange: (amount: number) => void;
  totalItems: number;
  subtotalAmount: number;
  totalAmount: number;
  onClearCart: () => void;
  onRemoveItem: (productId: number) => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onOpenPayment: () => void;
  formatRupiah: (amount: number) => string;
}

export const PosCartPanel = React.memo(function PosCartPanel({
  cartItems,
  customers,
  customerId,
  onCustomerIdChange,
  transactionDiscount,
  onDiscountChange,
  totalItems,
  subtotalAmount,
  totalAmount,
  onClearCart,
  onRemoveItem,
  onUpdateQuantity,
  onOpenPayment,
  formatRupiah,
}: PosCartPanelProps) {
  return (
    <div className="w-full lg:w-96 flex flex-col bg-card rounded-2xl border border-border/60 shadow-xs overflow-hidden shrink-0">
      <div className="p-4 border-b border-border/50 space-y-2.5 bg-muted/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            <h3 className="font-bold text-base">Keranjang</h3>
            <Badge variant="secondary" className="font-mono text-xs">
              {totalItems} item
            </Badge>
          </div>
          {cartItems.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearCart}
              className="h-8 px-2 text-destructive hover:bg-destructive/10 text-xs"
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              Kosongkan
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground shrink-0" />
          <Select
            value={customerId ? String(customerId) : "guest"}
            onValueChange={(val) => onCustomerIdChange(val === "guest" ? null : Number(val))}
          >
            <SelectTrigger className="h-8 text-xs bg-background" aria-label="Pilih Pelanggan">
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

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {cartItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 text-muted-foreground">
            <ShoppingCart className="h-10 w-10 opacity-30 mb-2" />
            <p className="text-sm font-medium">Keranjang masih kosong</p>
            <p className="text-xs mt-1 max-w-50">
              Klik produk pada katalog atau scan barcode untuk menambah belanjaan.
            </p>
          </div>
        ) : (
          cartItems.map((item) => (
            <PosCartItem
              key={item.productId}
              item={item}
              formatRupiah={formatRupiah}
              onRemove={onRemoveItem}
              onUpdateQuantity={onUpdateQuantity}
            />
          ))
        )}
      </div>

      <div className="p-4 border-t border-border/50 bg-muted/20 space-y-3">
        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal:</span>
            <span className="font-mono">{formatRupiah(subtotalAmount)}</span>
          </div>

          <div className="flex items-center justify-between text-muted-foreground">
            <span>Diskon Total (Rp):</span>
            <CurrencyInput
              value={transactionDiscount}
              onValueChange={onDiscountChange}
              className="h-6 w-28 text-right text-xs font-mono py-0 px-2 bg-background"
              placeholder="0"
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
          onClick={onOpenPayment}
          disabled={cartItems.length === 0}
          className="w-full h-12 text-base font-bold shadow-md gap-2"
        >
          <Banknote className="h-5 w-5" />
          <span>BAYAR (F4)</span>
        </Button>
      </div>
    </div>
  );
});