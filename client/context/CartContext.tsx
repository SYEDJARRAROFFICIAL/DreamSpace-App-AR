// // // import React, { createContext, useContext, useState } from "react";
// // // import { CartItem, Product } from "../types";

// // // type CartContextType = {
// // //   items: CartItem[];
// // //   addToCart: (product: Product, quantity?: number) => void;
// // //   removeFromCart: (productId: string) => void;
// // //   updateQuantity: (productId: string, quantity: number) => void;
// // //   clearCart: () => void;
// // //   totalItems: number;
// // //   totalPrice: number;
// // // };

// // // const CartContext = createContext<CartContextType>({
// // //   items: [],
// // //   addToCart: () => {},
// // //   removeFromCart: () => {},
// // //   updateQuantity: () => {},
// // //   clearCart: () => {},
// // //   totalItems: 0,
// // //   totalPrice: 0,
// // // });

// // // export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
// // //   children,
// // // }) => {
// // //   const [items, setItems] = useState<CartItem[]>([]);

// // //   const addToCart = (product: Product, quantity = 1) => {
// // //     setItems((prevItems) => {
// // //       const existingItem = prevItems.find(
// // //         (item) => item.product._id === product._id
// // //       );

// // //       if (existingItem) {
// // //         return prevItems.map((item) =>
// // //           item.product._id === product._id
// // //             ? { ...item, quantity: item.quantity + quantity }
// // //             : item
// // //         );
// // //       } else {
// // //         return [...prevItems, { product, quantity }];
// // //       }
// // //     });
// // //   };

// // //   const removeFromCart = (productId: string) => {
// // //     setItems((prevItems) =>
// // //       prevItems.filter((item) => item.product._id !== productId)
// // //     );
// // //   };

// // //   const updateQuantity = (productId: string, quantity: number) => {
// // //     if (quantity <= 0) {
// // //       removeFromCart(productId);
// // //       return;
// // //     }

// // //     setItems((prevItems) =>
// // //       prevItems.map((item) =>
// // //         item.product._id === productId ? { ...item, quantity } : item
// // //       )
// // //     );
// // //   };

// // //   const clearCart = () => {
// // //     setItems([]);
// // //   };

// // //   const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

// // //   const totalPrice = items.reduce(
// // //     (sum, item) => sum + item.product.price * item.quantity,
// // //     0
// // //   );

// // //   return (
// // //     <CartContext.Provider
// // //       value={{
// // //         items,
// // //         addToCart,
// // //         removeFromCart,
// // //         updateQuantity,
// // //         clearCart,
// // //         totalItems,
// // //         totalPrice,
// // //       }}
// // //     >
// // //       {children}
// // //     </CartContext.Provider>
// // //   );
// // // };

// // // export const useCart = () => useContext(CartContext);


// // import { createContext, useContext, useEffect, useState, ReactNode } from "react";
// // import axios from "axios";
// // import { CartItem, Product } from "../types";
// // import * as SecureStore from "expo-secure-store";

// // interface CartContextType {
// //   items: CartItem[];
// //   addToCart: (product: Product, quantity: number) => Promise<void>;
// //   updateQuantity: (productId: string, quantity: number) => Promise<void>;
// //   removeFromCart: (productId: string) => Promise<void>;
// //   totalPrice: number;
// //   loading: boolean;
// //   fetchCart: () => Promise<void>;
// // }

// // const CartContext = createContext<CartContextType | undefined>(undefined);

// // interface CartProviderProps {
// //   children: ReactNode;
// // }

// // export const CartProvider = ({ children }: CartProviderProps) => {
// //   const [items, setItems] = useState<CartItem[]>([]);
// //   const [loading, setLoading] = useState(false);

// //   const fetchCart = async () => {
// //     try {
// //       setLoading(true);
// //       const token = await SecureStore.getItemAsync("token");
  
// //       if (!token) {
// //         console.warn("No token found. Please log in.");
// //         setLoading(false);
// //         return;
// //       }
  
// //       const res = await axios.get("http://192.168.10.2:3000/api/v1/cart", {
// //         headers: {
// //           Authorization: `Bearer ${token}`,
// //         },
// //       });
// //       setItems(res.data.cart.items);
// //       console.log('====================================');
// //       console.log("there are products in cart");
// //       console.log(res.data);
// //       console.log('====================================');
// //       console.log(items);
// //       console.log('====================================');
// //       // setItems(res.data);
// //     } catch (error) {
// //       if (error instanceof Error) {
// //         console.error("Error Fetching Cart:", error.message);
// //       } else {
// //         console.error("Unknown error:", error);
// //       }    } finally {
// //       setLoading(false);
// //     }
// //   };
  
// //   const addToCart = async (product: Product, quantity: number) => {
// //   const token = await SecureStore.getItemAsync("token");
// //   const res = await axios.post(
// //     "http://192.168.10.2:3000/api/v1/cart/add",
// //     { productId: product._id, quantity },
// //     {
// //       headers: {
// //         Authorization: `Bearer ${token}`,
// //       },
// //     }
// //   );
// //   setItems(res.data);
// // };


// //   const updateQuantity = async (productId: string, quantity: number) => {
// //     try {
// //       const token = await SecureStore.getItemAsync("token");
// //       console.log("calling update cart api");
// //       console.log(token);
      
// //       console.log(productId);
// //       console.log(quantity);
// //       const res = await axios.put(
// //         "http://192.168.10.2:3000/api/v1/cart/update",
// //         { productId, quantity },
// //         {
// //           headers: {
// //             Authorization: `Bearer ${token}`,
// //           },
// //         }
// //       );
  
// //       console.log("after calling update cart api");
// //       setItems(res.data.cart.items);
// //     } catch (error) {
// //       if (axios.isAxiosError(error)) {
// //         console.error("Axios error:", error.response?.data || error.message);
// //       } else {
// //         console.error("Unexpected error:", error);
// //       }
// //     }
// //   };
  

// // const removeFromCart = async (productId: string) => {
// //   const token = await SecureStore.getItemAsync("token");
// //   const res = await axios.delete(`http://192.168.10.2:3000/api/v1/cart/remove/${productId}`, {
// //     headers: {
// //       Authorization: `Bearer ${token}`, // 👈 Include token
// //     },
// //   });
// //   setItems(res.data);
// // };


// // //   const totalPrice = items.reduce(
// // //     (sum, item) => sum + item.product.price * item.quantity,
// // //     0
// //   //   );
  
// //   const totalPrice = (Array.isArray(items) ? items : []).reduce(
// //     (sum, item) => sum + item.product.price * item.quantity,
// //     0
// //   );
  

// //   useEffect(() => {
// //     fetchCart();
// //   }, []);

// //   return (
// //     <CartContext.Provider
// //       value={{
// //         items,
// //         addToCart,
// //         updateQuantity,
// //         removeFromCart,
// //         totalPrice,
// //         loading,
// //         fetchCart,
// //       }}
// //     >
// //       {children}
// //     </CartContext.Provider>
// //   );
// // };

// // export const useCart = () => {
// //   const context = useContext(CartContext);
// //   if (!context) {
// //     throw new Error("useCart must be used within a CartProvider");
// //   }
// //   return context;
// // };


// import { createContext, useContext, useEffect, useState, ReactNode } from "react";
// import axios from "axios";
// import { CartItem, Product } from "../types";
// import * as SecureStore from "expo-secure-store";

// interface CartContextType {
//   items: CartItem[];
//   // === CHANGE START: Updated addToCart signature to include quantity ===
//   addToCart: (product: Product, quantity: number) => Promise<void>;
//   // === CHANGE END ===
//   updateQuantity: (productId: string, quantity: number) => Promise<void>;
//   removeFromCart: (productId: string) => Promise<void>;
//   totalPrice: number;
//   loading: boolean;
//   fetchCart: () => Promise<void>;
// }

// const CartContext = createContext<CartContextType | undefined>(undefined);

// interface CartProviderProps {
//   children: ReactNode;
// }

// export const CartProvider = ({ children }: CartProviderProps) => {
//   const [items, setItems] = useState<CartItem[]>([]);
//   const [loading, setLoading] = useState(false);

//   const fetchCart = async () => {
//     try {
//       setLoading(true);
//       const token = await SecureStore.getItemAsync("token");
  
//       if (!token) {
//         console.warn("No token found. Please log in.");
//         setLoading(false);
//         return;
//       }
  
//       const res = await axios.get("http://192.168.10.2:3000/api/v1/cart", {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });
//       setItems(res.data.cart.items);
//       console.log('====================================');
//       console.log("there are products in cart");
//       console.log(res.data);
//       console.log('====================================');
//       console.log(items);
//       console.log('====================================');
//     } catch (error) {
//       if (error instanceof Error) {
//         console.error("Error Fetching Cart:", error.message);
//       } else {
//         console.error("Unknown error:", error);
//       }
//     } finally {
//       setLoading(false);
//     }
//   };
  
//   const addToCart = async (product: Product, quantity: number) => {
//     try {
//       const token = await SecureStore.getItemAsync("token");
//       if (!token) {
//         throw new Error("No authentication token found");
//       }
//       const res = await axios.post(
//         "http://192.168.10.2:3000/api/v1/cart/add",
//         { productId: product._id, quantity },
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//       setItems(res.data.cart.items); // Updated to match backend response structure
//     } catch (error) {
//       if (axios.isAxiosError(error)) {
//         console.error("Axios error:", error.response?.data || error.message);
//         throw error;
//       } else {
//         console.error("Unexpected error:", error);
//         throw error;
//       }
//     }
//   };

//   const updateQuantity = async (productId: string, quantity: number) => {
//     try {
//       const token = await SecureStore.getItemAsync("token");
//       console.log("calling update cart api");
//       console.log(token);
//       console.log(productId);
//       console.log(quantity);
//       const res = await axios.put(
//         "http://192.168.10.2:3000/api/v1/cart/update",
//         { productId, quantity },
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//       console.log("after calling update cart api");
//       setItems(res.data.cart.items);
//     } catch (error) {
//       if (axios.isAxiosError(error)) {
//         console.error("Axios error:", error.response?.data || error.message);
//       } else {
//         console.error("Unexpected error:", error);
//       }
//     }
//   };

//   const removeFromCart = async (productId: string) => {
//     try {
//       const token = await SecureStore.getItemAsync("token");
//       if (!token) {
//         throw new Error("No authentication token found");
//       }
//       const res = await axios.delete(`http://192.168.10.2:3000/api/v1/cart/remove/${productId}`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });
//       setItems(res.data.cart.items); // Updated to match backend response structure
//     } catch (error) {
//       if (axios.isAxiosError(error)) {
//         console.error("Axios error:", error.response?.data || error.message);
//         throw error;
//       } else {
//         console.error("Unexpected error:", error);
//         throw error;
//       }
//     }
//   };

//   const totalPrice = (Array.isArray(items) ? items : []).reduce(
//     (sum, item) => sum + item.product.price * item.quantity,
//     0
//   );

//   useEffect(() => {
//     fetchCart();
//   }, []);

//   return (
//     <CartContext.Provider
//       value={{
//         items,
//         addToCart,
//         updateQuantity,
//         removeFromCart,
//         totalPrice,
//         loading,
//         fetchCart,
//       }}
//     >
//       {children}
//     </CartContext.Provider>
//   );
// };

// export const useCart = () => {
//   const context = useContext(CartContext);
//   if (!context) {
//     throw new Error("useCart must be used within a CartProvider");
//   }
//   return context;
// };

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
  totalItems: number;
  loading: boolean;
  fetchCart: () => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

<<<<<<< HEAD
interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider = ({ children }: CartProviderProps) => {
=======
//SUnyan Cake CArt

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
>>>>>>> bef8663fd377c94159de802292d741b722bed093
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const fetchCart = async () => {
    try {
      setLoading(true);
      const token = await SecureStore.getItemAsync("token");
  
      if (!token) {
        console.warn("No token found. Please log in.");
        setItems([]);
        return;
      }
  
      const res = await axios.get("http://192.168.10.2:3000/api/v1/cart", {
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
      console.log('====================================');
      console.log("Fetched cart items:", validItems);
      console.log('====================================');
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
    try {
      setLoading(true);
      const token = await SecureStore.getItemAsync("token");
      if (!token) {
        throw new Error("No authentication token found");
      }
      // === CHANGE START: Strengthen quantity validation ===
      if (!Number.isFinite(quantity) || quantity < 1) {
        throw new Error("Invalid quantity: Must be a positive number");
      }
      console.log("addToCart payload:", { productId: product._id, quantity, variant: null });
      // === CHANGE END ===
      const res = await axios.post(
        "http://192.168.10.2:3000/api/v1/cart/add",
        { productId: product._id, quantity, variant: null },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("addToCart response:", JSON.stringify(res.data.cart.items, null, 2));
      // const validItems = res.data.cart.items.reduce((acc: CartItem[], item: CartItem) => {
      //   const isValid = item.product && typeof item.product.price === "number" && item.quantity > 0;
      //   if (!isValid) {
      //     console.warn("Invalid cart item from addToCart:", item);
      //     return acc;
      //   }
      //   const existingItem = acc.find(
      //     (i) => i.product._id === item.product._id
      //       // && (i.variant === item.variant || (!i.variant && !item.variant))
      //   );
      //   if (existingItem) {
      //     existingItem.quantity += item.quantity;
      //     return acc;
      //   }
      //   return [...acc, item];
      // }, []);
      // setItems(validItems);

      setItems(res.data.cart.items);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Axios error adding to cart:", error.response?.data || error.message);
        if (error.response?.status === 401) {
          Alert.alert("Session Expired", "Please log in again.");
          throw new Error("Unauthorized: Please log in again");
        }
        throw new Error(error.response?.data?.message || "Failed to add to cart");
      } else {
        console.error("Unexpected error adding to cart:", error);
        throw error;
      }
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    try {
      setLoading(true);
      const token = await SecureStore.getItemAsync("token");
      if (!token) {
        throw new Error("No authentication token found");
      }
      const res = await axios.put(
        "http://192.168.10.2:3000/api/v1/cart/update",
        { productId, quantity },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const validItems = res.data.cart.items.filter((item: CartItem) => {
        const isValid = item.product && typeof item.product.price === "number" && item.quantity > 0;
        if (!isValid) {
          console.warn("Invalid cart item from updateQuantity:", item);
        }
        return isValid;
      });
      setItems(validItems);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Axios error updating quantity:", error.response?.data || error.message);
        // === CHANGE START: Remove router.push, throw error for 401 ===
        if (error.response?.status === 401) {
          Alert.alert("Session Expired", "Please log in again.");
          throw new Error("Unauthorized: Please log in again");
        }
        // === CHANGE END ===
        throw error;
      } else {
        console.error("Unexpected error updating quantity:", error);
        throw error;
      }
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId: string) => {
    try {
      setLoading(true);
      const token = await SecureStore.getItemAsync("token");
      if (!token) {
        throw new Error("No authentication token found");
      }
      const res = await axios.delete(`http://192.168.10.2:3000/api/v1/cart/remove/${productId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const validItems = res.data.cart.items.filter((item: CartItem) => {
        const isValid = item.product && typeof item.product.price === "number" && item.quantity > 0;
        if (!isValid) {
          console.warn("Invalid cart item from removeFromCart:", item);
        }
        return isValid;
      });
      setItems(validItems);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Axios error removing from cart:", error.response?.data || error.message);
        // === CHANGE START: Remove router.push, throw error for 401 ===
        if (error.response?.status === 401) {
          Alert.alert("Session Expired", "Please log in again.");
          throw new Error("Unauthorized: Please log in again");
        }
        // === CHANGE END ===
        throw error;
      } else {
        console.error("Unexpected error removing from cart:", error);
        throw error;
      }
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    try {
      setLoading(true);
      const token = await SecureStore.getItemAsync("token");
      if (!token) {
        throw new Error("No authentication token found");
      }
      await axios.delete("http://192.168.10.2:3000/api/v1/cart/clear", {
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
      setLoading(false);
    }
  };
  
  const totalPrice = (Array.isArray(items) ? items : []).reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );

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