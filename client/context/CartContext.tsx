
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import axios from "axios";
import { CartItem, Product } from "../types";
import * as SecureStore from "expo-secure-store";
import { Alert } from "react-native";

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  totalPrice: number;
  subtotal: number;
  taxAmount: number;
  shippingCost: number;
  totalItems: number;
  loading: boolean;
  fetchCart: () => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider = ({ children }: CartProviderProps) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  // Price calculations
  const subtotal = (Array.isArray(items) ? items : []).reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );

  const taxRate = 0.05; // 5%
  const taxAmount = subtotal * taxRate;
  const shippingCost = totalItems > 0 ? 2.00 : 0; // Only charge shipping if there are items
  const totalPrice = subtotal + taxAmount + shippingCost;
  const fetchCart = async () => {
    try {
      setLoading(true);
      const token = await SecureStore.getItemAsync("token");

      if (!token) {
        console.warn("No token found. Please log in.");
        setItems([]);
        return;
      }

      const res = await axios.get("http://192.168.100.7:3000/api/v1/cart", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const validItems = res.data.cart.items.filter((item: CartItem) => {
        const isValid = item.product && typeof item.product.price === "number" && item.quantity > 0;
        if (!isValid) {
          console.warn("Invalid cart item:", item);
        }
        return isValid;
      });
      setItems(validItems);
      // console.log('====================================');
      // console.log("Fetched cart items:", validItems);
      // console.log('====================================');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Axios error fetching cart:", error.response?.data || error.message);
        // === CHANGE START: Remove router.push, throw error for 401 ===
        if (error.response?.status === 401) {
          Alert.alert("Session Expired", "Please log in again.");
          throw new Error("Unauthorized: Please log in again");
        }
        // === CHANGE END ===
      } else {
        console.error("Unexpected error fetching cart:", error);
      }
      setItems([]);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product: Product, quantity: number) => {
    const token = await SecureStore.getItemAsync("token");
    if (!token) throw new Error("No authentication token found");

    const res = await axios.post(
      "http://192.168.100.7:3000/api/v1/cart/add",
      { productId: product._id, quantity, variant: null },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const addedItem = res.data.cart.items.find((item: CartItem) => item.product._id === product._id);
    if (!addedItem || typeof addedItem.product.price !== "number" || addedItem.quantity <= 0) {
      console.warn("Invalid item from addToCart:", addedItem);
      return;
    }

    setItems((prevItems) => {
      const index = prevItems.findIndex((item) => item.product._id === product._id);
      if (index > -1) {
        const updated = [...prevItems];
        updated[index] = addedItem;
        return updated;
      } else {
        return [...prevItems, addedItem];
      }
    });
  };


  const updateQuantity = async (productId: string, quantity: number) => {
    const token = await SecureStore.getItemAsync("token");
    if (!token) throw new Error("No authentication token found");

    const res = await axios.put(
      "http://192.168.100.7:3000/api/v1/cart/update",
      { productId, quantity },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const updatedItem = res.data.cart.items.find(
      (item: CartItem) => item.product._id === productId
    );

    if (!updatedItem || typeof updatedItem.product.price !== "number") {
      console.warn("Invalid item returned from updateQuantity:", updatedItem);
      return;
    }

    setItems((prevItems) =>
      prevItems.map((item) =>
        item.product._id === productId ? updatedItem : item
      )
    );
  };


  const removeFromCart = async (productId: string) => {
    const token = await SecureStore.getItemAsync("token");
    if (!token) throw new Error("No authentication token found");

    await axios.delete(`http://192.168.100.7:3000/api/v1/cart/remove/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    setItems((prevItems) =>
      prevItems.filter((item) => item.product._id !== productId)
    );
  };


  const clearCart = async () => {
    try {
      // setLoading(true);
      const token = await SecureStore.getItemAsync("token");
      if (!token) {
        throw new Error("No authentication token found");
      }
      await axios.delete("http://192.168.100.7:3000/api/v1/cart/clear", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setItems([]); // Clear items locally after successful API call
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Axios error clearing cart:", error.response?.data || error.message);
        if (error.response?.status === 401) {
          Alert.alert("Session Expired", "Please log in again.");
          throw new Error("Unauthorized: Please log in again");
        }
        throw error;
      } else {
        console.error("Unexpected error clearing cart:", error);
        throw error;
      }
    } finally {
      // setLoading(false);
    }
  };

  // useEffect(() => {
  //   fetchCart();
  // }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        totalItems,
        subtotal,
        taxAmount,
        shippingCost,
        totalPrice,
        loading,
        fetchCart,
        clearCart,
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