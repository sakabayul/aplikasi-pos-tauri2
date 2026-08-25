"use client";

import { create } from "zustand";
import type { CartItem } from "@/domain/transactions/types";
import type { Product, ProductWithCategory } from "@/domain/products/types";

interface CartState {
  items: CartItem[];
  transactionDiscount: number;
  customerId: number | null;
  notes: string;

  // Actions
  addItem: (product: Product | ProductWithCategory, quantity?: number) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  updateItemDiscount: (productId: number, discount: number) => void;
  setTransactionDiscount: (amount: number) => void;
  setCustomerId: (id: number | null) => void;
  setNotes: (notes: string) => void;
  clearCart: () => void;

  // Computations
  getSubtotal: () => number;
  getTotal: () => number;
  getTotalItems: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  transactionDiscount: 0,
  customerId: null,
  notes: "",

  addItem: (product, quantity = 1) => {
    set((state) => {
      const existingIndex = state.items.findIndex(
        (item) => item.productId === product.id
      );

      if (existingIndex > -1) {
        const updated = [...state.items];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return { items: updated };
      }

      const newItem: CartItem = {
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        priceAtSale: product.sellingPrice,
        costAtSale: product.costPrice,
        quantity,
        discountAmount: 0,
      };

      return { items: [...state.items, newItem] };
    });
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((item) => item.productId !== productId),
    }));
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    set((state) => ({
      items: state.items.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.round(quantity) }
          : item
      ),
    }));
  },

  updateItemDiscount: (productId, discount) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.productId === productId
          ? { ...item, discountAmount: Math.max(0, Math.round(discount)) }
          : item
      ),
    }));
  },

  setTransactionDiscount: (amount) => {
    set({ transactionDiscount: Math.max(0, Math.round(amount)) });
  },

  setCustomerId: (id) => {
    set({ customerId: id });
  },

  setNotes: (notes) => {
    set({ notes });
  },

  clearCart: () => {
    set({
      items: [],
      transactionDiscount: 0,
      customerId: null,
      notes: "",
    });
  },

  getSubtotal: () => {
    return get().items.reduce((sum, item) => {
      const itemSubtotal = item.priceAtSale * item.quantity - item.discountAmount;
      return sum + Math.max(0, itemSubtotal);
    }, 0);
  },

  getTotal: () => {
    const subtotal = get().getSubtotal();
    return Math.max(0, subtotal - get().transactionDiscount);
  },

  getTotalItems: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
