import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "./auth";

interface WishlistContextValue {
  wishlistIds: string[];
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
};

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  // load this user's wishlist when they sign in (and clear it when they sign out)
  useEffect(() => {
    setLoadedFor(null);
    setWishlistIds([]);
    if (!userId) return;

    let cancelled = false;
    AsyncStorage.getItem(`wishlist:${userId}`)
      .then((value) => {
        if (cancelled) return;
        setWishlistIds(value ? JSON.parse(value) : []);
        setLoadedFor(userId);
      })
      .catch(() => {
        if (!cancelled) setLoadedFor(userId);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // save every change (but never before the saved list has been loaded)
  useEffect(() => {
    if (userId && loadedFor === userId) {
      AsyncStorage.setItem(`wishlist:${userId}`, JSON.stringify(wishlistIds)).catch(() => {});
    }
  }, [wishlistIds, userId, loadedFor]);

  const isInWishlist = (productId: string) => wishlistIds.includes(productId);

  const toggleWishlist = (productId: string) =>
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );

  return (
    <WishlistContext.Provider value={{ wishlistIds, isInWishlist, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}
