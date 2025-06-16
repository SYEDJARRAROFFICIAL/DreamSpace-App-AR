// import React, { useEffect, useState } from "react";
// import { View, Text, ScrollView, TouchableOpacity } from "react-native";
// import { useLocalSearchParams, useRouter } from "expo-router";
// import { useOrders } from "../../context/OrderContext";
// import type { Order } from "../../types/Order";

// export default function OrderDetailsPage() {
//   const { orderId } = useLocalSearchParams();
//   const { getOrderById, cancelOrder } = useOrders();
//   const router = useRouter();

//   const [order, setOrder] = useState<Order | null>(null);

//   useEffect(() => {
//     if (orderId) {
//       getOrderById(orderId as string).then(setOrder);
//     }
//   }, [orderId]);

//   if (!order) return <Text>Order not found.</Text>;

//   const handleCancel = async () => {
//     await cancelOrder(order._id);
//     router.back();
//   };

//   return (
//     <ScrollView style={{ padding: 16 }}>
//       <Text style={{ fontWeight: "bold", fontSize: 18 }}>Order #{order._id.slice(-6)}</Text>
//       <Text>Status: {order.deliveryStatus}</Text>
//       <Text>Payment: {order.paymentStatus}</Text>
//       <Text>Total: ${order.total.toFixed(2)}</Text>
//       <Text>Date: {new Date(order.createdAt).toLocaleString()}</Text>
//       <Text style={{ marginTop: 8, fontWeight: "bold" }}>Items:</Text>
//       {order.items.map((item) => (
//         <View key={item.productId} style={{ marginBottom: 8 }}>
//           <Text>{item.name} × {item.quantity} (${item.price})</Text>
//         </View>
//       ))}
//       {order.deliveryStatus === "Pending" && (
//         <TouchableOpacity
//           style={{ marginTop: 16, backgroundColor: "#e11d48", padding: 12, borderRadius: 8 }}
//           onPress={handleCancel}
//         >
//           <Text style={{ color: "#fff", textAlign: "center" }}>Cancel Order</Text>
//         </TouchableOpacity>
//       )}
//     </ScrollView>
//   );
// }