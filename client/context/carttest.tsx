import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import axios from "axios";
import { CartItem, Product } from "../types";

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  totalPrice: number;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider = ({ children }: CartProviderProps) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    setLoading(true);
    const res = await axios.get("/api/cart");
    setItems(res.data);
    setLoading(false);
  };

  const addToCart = async (product: Product) => {
    const res = await axios.post("/api/cart", { productId: product._id });
    setItems(res.data);
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    const res = await axios.put(`/api/cart/${productId}`, { quantity });
    setItems(res.data);
  };

  const removeFromCart = async (productId: string) => {
    const res = await axios.delete(`/api/cart/${productId}`);
    setItems(res.data);
  };

  const totalPrice = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  useEffect(() => {
    fetchCart();
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        totalPrice,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
