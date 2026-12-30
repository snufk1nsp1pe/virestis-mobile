import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { CartItem, Product } from "@/types";
import { useAuth } from "./auth";

interface CartContextValue {
  items: CartItem[];
  cartTotal: number;
  cartItemCount: number;
  // returns an error message, or null when the item was added
  addToCart: (product: Product, quantity?: number) => string | null;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);

  // empty the cart when the user signs out
  useEffect(() => {
    if (!token) setItems([]);
  }, [token]);

  const addToCart = (product: Product, quantity = 1): string | null => {
    const existing = items.find((i) => i.product._id === product._id);
    const newQuantity = (existing?.quantity ?? 0) + quantity;

    if (product.stock <= 0) return "This product is out of stock";
    if (newQuantity > product.stock) return `Only ${product.stock} in stock`;

    setItems((prev) =>
      existing
        ? prev.map((i) => (i.product._id === product._id ? { ...i, quantity: newQuantity } : i))
        : [...prev, { product, quantity }]
    );
    return null;
  };

  const updateQuantity = (productId: string, quantity: number) =>
    setItems((prev) =>
      prev.map((i) =>
        i.product._id === productId
          ? { ...i, quantity: Math.max(1, Math.min(quantity, i.product.stock)) }
          : i
      )
    );

  const removeFromCart = (productId: string) =>
    setItems((prev) => prev.filter((i) => i.product._id !== productId));

  const clearCart = () => setItems([]);

  const cartTotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const cartItemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, cartTotal, cartItemCount, addToCart, updateQuantity, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}
