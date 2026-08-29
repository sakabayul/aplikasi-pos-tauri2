import * as React from "react";
import { Trash2, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuantityInput } from "@/components/forms/quantity-input";
import type { CartItem } from "@/domain/transactions";


interface PosCartItemProps {
  item: CartItem;
  formatRupiah: (amount: number) => string;
  onRemove: (productId: number) => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
}

export const PosCartItem = React.memo(function PosCartItem({
  item,
  formatRupiah,
  onRemove,
  onUpdateQuantity,
}: PosCartItemProps) {
  const itemTotal = item.priceAtSale * item.quantity - item.discountAmount;

  return (
    <div className="flex flex-col p-2.5 rounded-xl border border-border/50 bg-background/60 hover:bg-background transition-colors gap-2">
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
          onClick={() => onRemove(item.productId)}
          aria-label={`Hapus ${item.productName} dari keranjang`}
          className="h-6 w-6 text-muted-foreground hover:text-destructive shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/30">
        <div className="flex items-center border border-border/70 rounded-lg bg-card overflow-hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
            aria-label="Kurangi kuantitas"
            className="h-7 w-7 rounded-none hover:bg-muted"
          >
            <Minus className="h-3 w-3" />
          </Button>
          <QuantityInput
            value={item.quantity}
            min={1}
            onValueChange={(newQty) => onUpdateQuantity(item.productId, newQty)}
            className="h-7 w-12 border-0 rounded-none text-center font-bold text-xs p-0 focus-visible:ring-0"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
            aria-label="Tambah kuantitas"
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
});