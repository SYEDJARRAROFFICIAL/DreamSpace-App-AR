import React, { createContext, useContext, useState } from "react";
import { Product } from "../types";

type WishlistContextType = {
  wishlist: Product[];
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (product: Product) => void;
  clearWishlist: () => void;
  isInWishlist: (productId: string) => boolean;
};

const WishlistContext = createContext<WishlistContextType>({
  wishlist: [],
  addToWishlist: () => {},
  removeFromWishlist: () => {},
  toggleWishlist: () => {},
  clearWishlist: () => {},
  isInWishlist: () => false,
});

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [wishlist, setWishlist] = useState<Product[]>([]);

  const addToWishlist = (product: Product) => {
    setWishlist((prev) =>
      prev.some((item) => item._id === product._id) ? prev : [...prev, product]
    );
  };

  const removeFromWishlist = (productId: string) => {
    setWishlist((prev) => prev.filter((item) => item._id !== productId));
  };

  // From your initial WishlistContext
const toggleWishlist = (product: Product) => {
  setWishlist((prev) => { // 'wishlist' is the local state array
    const exists = prev.some((item) => item._id === product._id); // Assuming product.id is the unique key
    return exists
      ? prev.filter((item) => item._id !== product._id)
      : [...prev, product];
  });
  
  // !!! IMPORTANT: A backend call should be made here to sync the change !!!
  // e.g., api.toggleWishlistOnServer(product.id, productDataForBackend);
  // After the backend call, you MUST update the local 'wishlist' state
  // with the TRUE state from the server.
};

  const clearWishlist = () => {
    setWishlist([]);
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some((item) => item._id === productId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        clearWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
