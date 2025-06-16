import React from "react";
import { ScrollView, Text, RefreshControl } from "react-native";
import { useRouter } from "expo-router";
import { useOrders } from "../../context/OrderContext";
import OrderCard from "../../components/Orders/OrderCard";
import type { Order } from "../../types/Order";

export default function OrderPage() {
  const { orders, loading, fetchOrders } = useOrders();
  const router = useRouter();

  const handleViewDetails = (orderId: string) => {
    router.push(`/pages/order-details/${orderId}`);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#f8f8f8", padding: 16 }}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={fetchOrders} />
      }
    >
      <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 16 }}>
        My Orders
      </Text>
      {orders.length === 0 && !loading && (
        <Text style={{ textAlign: "center", marginTop: 32 }}>
          No orders found.
        </Text>
      )}
      {orders.map((order: Order) => (
        <OrderCard
          key={order._id}
          order={order}
          handleViewDetails={() => handleViewDetails(order._id)}
        />
      ))}
    </ScrollView>
  );
}
// // import React, { useEffect } from "react";
// // import { View, Text, ScrollView, RefreshControl } from "react-native";
// // import { useOrders } from "../../context/OrderContext";
// // import OrderCard from "../../components/Orders/OrderCard";

// // export default function OrderPage() {
// //   const { orders, loading, fetchOrders, cancelOrder } = useOrders();

// //   useEffect(() => {
// //     fetchOrders();
// //   }, []);

// //   return (
// //     <ScrollView
// //       style={{ flex: 1, backgroundColor: "#f8f8f8", padding: 16 }}
// //       refreshControl={
// //         <RefreshControl refreshing={loading} onRefresh={fetchOrders} />
// //       }
// //     >
// //       <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 16 }}>
// //         My Orders
// //       </Text>
// //       {orders.length === 0 && !loading && (
// //         <Text style={{ textAlign: "center", marginTop: 32 }}>
// //           No orders found.
// //         </Text>
// //       )}
// //       {orders.map((order) => (
// //         <OrderCard key={order._id} order={order} onCancel={cancelOrder} />
// //       ))}
// //     </ScrollView>
// //   );
// // }


// import React, { useEffect } from "react";
// import { View, Text, ScrollView, RefreshControl } from "react-native";
// import { useRouter } from "expo-router";
// import { useOrders } from "../../context/OrderContext";
// import OrderCard from "../../components/Orders/OrderCard";
// import type { Order } from "../../types/Order"; // <-- Use shared type

// export default function OrderPage() {
//   const { orders, loading, fetchOrders, cancelOrder } = useOrders();
//   const router = useRouter();

//   useEffect(() => {
//     fetchOrders();
//   }, []);

//   const handleViewDetails = (orderId: string) => {
//     router.push(`/pages/order-details/${orderId}`);
//   };

//   return (
//     <ScrollView
//       style={{ flex: 1, backgroundColor: "#f8f8f8", padding: 16 }}
//       refreshControl={
//         <RefreshControl refreshing={loading} onRefresh={fetchOrders} />
//       }
//     >
//       <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 16 }}>
//         My Orders
//       </Text>
//       {orders.length === 0 && !loading && (
//         <Text style={{ textAlign: "center", marginTop: 32 }}>
//           No orders found.
//         </Text>
//       )}
//       {orders.map((order: Order) => (
//         <OrderCard
//           key={order._id}
//           order={order}
//           onViewDetails={() => handleViewDetails(order._id)}
//         />
//       ))}
//     </ScrollView>
//   );
// }