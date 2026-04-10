import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product } from '../types';

interface CartState {
  items: CartItem[];
  addItem: (product: Product, variantId?: string) => void;
  removeItem: (productId: string, variantId?: string) => void;
  updateQty: (productId: string, variantId: string | undefined, qty: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
}

const key = (id: string, variantId?: string) => `${id}::${variantId ?? ''}`;

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem(product, variantId) {
        set(state => {
          const k = key(product.id, variantId);
          const existing = state.items.find(i => key(i.product.id, i.variantId) === k);
          if (existing) {
            return {
              items: state.items.map(i =>
                key(i.product.id, i.variantId) === k
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            };
          }
          return { items: [...state.items, { product, variantId, quantity: 1 }] };
        });
      },

      removeItem(productId, variantId) {
        set(state => ({
          items: state.items.filter(i => key(i.product.id, i.variantId) !== key(productId, variantId)),
        }));
      },

      updateQty(productId, variantId, qty) {
        if (qty < 1) { get().removeItem(productId, variantId); return; }
        set(state => ({
          items: state.items.map(i =>
            key(i.product.id, i.variantId) === key(productId, variantId)
              ? { ...i, quantity: qty }
              : i
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      totalItems: () => get().items.reduce((s, i) => s + i.quantity, 0),

      totalPrice: () =>
        get().items.reduce((s, i) => {
          const variant = i.product.variants.find(v => v.id === i.variantId);
          const basePrice = i.product.salePrice ?? i.product.price;
          return s + (basePrice + (variant?.priceDelta ?? 0)) * i.quantity;
        }, 0),
    }),
    { name: 'vr-cart' }
  )
);
