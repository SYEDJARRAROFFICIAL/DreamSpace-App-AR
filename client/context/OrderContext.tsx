// // import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
// // import axios from "axios";
// // import * as SecureStore from "expo-secure-store";

// // // --- Types ---
// // export type Order = {
// //   _id: string;
// //   deliveryStatus: string;
// //   paymentStatus: string;
// //   total: number;
// //   createdAt: string;
// //   items: {
// //     productId: string;
// //     name: string;
// //     quantity: number;
// //     price: number;
// //     image?: string;
// //   }[];
// //   // Add more fields as needed
// // };

// // type OrderContextType = {
// //   orders: Order[];
// //   loading: boolean;
// //   fetchOrders: () => Promise<void>;
// //   cancelOrder: (orderId: string) => Promise<void>;
// // };

// // const OrderContext = createContext<OrderContextType | undefined>(undefined);

// // export const useOrders = () => {
// //   const ctx = useContext(OrderContext);
// //   if (!ctx) throw new Error("useOrders must be used within OrderProvider");
// //   return ctx;
// // };

// // export const OrderProvider = ({ children }: { children: ReactNode }) => {
// //   const [orders, setOrders] = useState<Order[]>([]);
// //   const [loading, setLoading] = useState(false);

// //   const fetchOrders = async () => {
// //     setLoading(true);
// //     try {console.log("order context fetchOrders called");
// //       const token = await SecureStore.getItemAsync("token");
// //       if (!token) {
// //         console.error("No token found");
// //         setOrders([]);
// //         setLoading(false);
// //         return;
// //       }
// //       console.log('token', token);
// //         const res = await axios.get(
// //           "http://192.168.100.7:3000/api/v1/order/my",
// //           {
// //             headers: {
// //               Authorization: `Bearer ${token}`,
// //             },
// //           }
// //       );
// //       console.log('====================================');
// //       console.log('res.data', res.data);
// //       setOrders(res.data);
// //     } catch (err) {
// //       setOrders([]);
// //     }
// //     setLoading(false);
// //   };

// //   const cancelOrder = async (orderId: string) => {
// //     try {
// //       const token = await SecureStore.getItemAsync("token");
// //       if (!token) {
// //         console.error("No token found");
// //         setOrders([]);
// //         setLoading(false);
// //         return;
// //       }
// //       console.log('token at cancelling order', token);
// //       await axios.patch(
// //         `http://192.168.100.7:3000/api/v1/order/${orderId}/cancel`,{},{
// //           headers: {
// //             Authorization: `Bearer ${token}`,
// //           },
// //         }
// //       );
// //       console.log('====================================');
// //       console.log(`order cancelled`);
// //       console.log('====================================');
// //       setOrders((prev) =>
// //         prev.map((order) =>
// //           order._id === orderId
// //             ? { ...order, deliveryStatus: "Cancelled" }
// //             : order
// //         )
// //       );
// //     } catch (err) {
// //       // handle error
// //     }
// //   };

// //   useEffect(() => {
// //     fetchOrders();
// //   }, []);

// //   return (
// //     <OrderContext.Provider value={{ orders, loading, fetchOrders, cancelOrder }}>
// //       {children}
// //     </OrderContext.Provider>
// //   );
// // };



// import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
// import axios from "axios";
// import * as SecureStore from "expo-secure-store";
// import type { Order } from "../types/Order"; // <-- Use shared type

// type OrderContextType = {
//   orders: Order[];
//   loading: boolean;
//   fetchOrders: () => Promise<void>;
//   cancelOrder: (orderId: string) => Promise<void>;
// };

// const OrderContext = createContext<OrderContextType | undefined>(undefined);

// export const useOrders = () => {
//   const ctx = useContext(OrderContext);
//   if (!ctx) throw new Error("useOrders must be used within OrderProvider");
//   return ctx;
// };

// export const OrderProvider = ({ children }: { children: ReactNode }) => {
//   const [orders, setOrders] = useState<Order[]>([]);
//   const [loading, setLoading] = useState(false);

//   const fetchOrders = async () => {
//     setLoading(true);
//     try {
//       const token = await SecureStore.getItemAsync("token");
//       if (!token) {
//         setOrders([]);
//         setLoading(false);
//         return;
//       }
//       const res = await axios.get(
//         "http://192.168.100.7:3000/api/v1/order/my",
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//       setOrders(res.data);
//     } catch (err) {
//       setOrders([]);
//     }
//     setLoading(false);
//   };

//   const cancelOrder = async (orderId: string) => {
//     try {
//       const token = await SecureStore.getItemAsync("token");
//       if (!token) {
//         setOrders([]);
//         setLoading(false);
//         return;
//       }
//       await axios.patch(
//         `http://192.168.100.7:3000/api/v1/order/${orderId}/cancel`, {}, {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//       setOrders((prev) =>
//         prev.map((order) =>
//           order._id === orderId
//             ? { ...order, deliveryStatus: "Cancelled" }
//             : order
//         )
//       );
//     } catch (err) {
//       // handle error
//     }
//   };

//   useEffect(() => {
//     fetchOrders();
//   }, []);

//   return (
//     <OrderContext.Provider value={{ orders, loading, fetchOrders, cancelOrder }}>
//       {children}
//     </OrderContext.Provider>
//   );
// };



import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import axios from "axios";
import * as SecureStore from "expo-secure-store";
import type { Order } from "../types/Order";

type OrderContextType = {
  orders: Order[];
  loading: boolean;
  fetchOrders: () => Promise<void>;
  cancelOrder: (orderId: string) => Promise<void>;
  getOrderById: (orderId: string) => Promise<Order | null>;
};

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const useOrders = () => {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrders must be used within OrderProvider");
  return ctx;
};

export const OrderProvider = ({ children }: { children: ReactNode }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = await SecureStore.getItemAsync("token");
      if (!token) {
        setOrders([]);
        setLoading(false);
        return;
      }
      const res = await axios.get(
        "http://192.168.100.7:3000/api/v1/order/my",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setOrders(res.data);
    } catch (err) {
      setOrders([]);
    }
    setLoading(false);
  };

  // const cancelOrder = async (orderId: string) => {
  //   try {
  //     const token = await SecureStore.getItemAsync("token");
  //     if (!token) return;
  //     await axios.patch(
  //       `http://192.168.43.237:3000/api/v1/order/${orderId}/cancel`, {}, {
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //       }
  //     );
  //     setOrders((prev) =>
  //       prev.map((order) =>
  //         order._id === orderId
  //           ? { ...order, deliveryStatus: "Cancelled" }
  //           : order
  //       )
  //     );
  //   } catch (err) {}
  // };

  const cancelOrder = async (orderId: string) => {
    try {
      const token = await SecureStore.getItemAsync("token");
      if (!token) return;
      const response = await axios.patch(
<<<<<<< HEAD
        `http://192.168.43.237:3000/api/v1/order/${orderId}/cancel`, 
        {}, 
        {
=======
        `http://192.168.100.7:3000/api/v1/order/${orderId}/cancel`, {}, {
>>>>>>> f8209e36f8f8a0fe7469f70511a9e3acc29bafda
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      // Update the order in local state with the returned updated order
      if (response.data.order) {
        setOrders((prev) =>
          prev.map((o) =>
            o._id === orderId ? response.data.order : o
          )
        );
      }
      
      return response.data.order;
    } catch (err) {
      console.error("Error canceling order:", err);
      return null;
    }
  };



  // const getOrderById = (orderId: string) => orders.find(o => o._id === orderId);
  const getOrderById = async (orderId: string): Promise<Order | null> => {
    try {
      const token = await SecureStore.getItemAsync("token");
      if (!token) return null;
      const res = await axios.get(
        `http://192.168.100.7:3000/api/v1/order/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return res.data;
    } catch (err) {
      return null;
    }
  };

  
  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <OrderContext.Provider value={{ orders, loading, fetchOrders, cancelOrder, getOrderById }}>
      {children}
    </OrderContext.Provider>
  );
};

