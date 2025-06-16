import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Order } from "../../types/Order";
import Colors from "@/constants/Colors";

type Props = {
  order: Order;
  handleViewDetails: () => void;
};

export default function OrderCard({ order, handleViewDetails }: Props) {
  return (
    <View style={{
      backgroundColor: "#fff",
      borderRadius: 12,
      marginBottom: 16,
      padding: 16,
      elevation: 2,
    }}>
      <Text style={{ fontWeight: "bold" }}>Order #{order._id.slice(-6)}</Text>
      <Text>Status: {order.deliveryStatus}</Text>
      <Text>Total: ${order.total.toFixed(2)}</Text>
      <TouchableOpacity
        style={{ marginTop: 10,  backgroundColor: Colors.primary,padding: 10, borderRadius: 8 }}
        onPress={handleViewDetails}
      >
        <Text style={{ textAlign: "center" }}>View Details</Text>
      </TouchableOpacity>
    </View>
  );
}
// // // import React from "react";
// // // import { View, Text, TouchableOpacity } from "react-native";
// // // import { Ionicons } from "@expo/vector-icons";

// // // type OrderItem = {
// // //   productId: string;
// // //   name: string;
// // //   quantity: number;
// // // };

// // // type Order = {
// // //   _id: string;
// // //   deliveryStatus: "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
// // //   paymentStatus: "Pending" | "Paid" | "Failed";
// // //   total: number;
// // //   createdAt: string;
// // //   items: OrderItem[];
// // // };

// // // type Props = {
// // //   order: Order;
// // //   onViewDetails: () => void;
// // // };

// // // const statusConfig = {
// // //   Pending: { color: "#8b5cf6", bg: "#f3e8ff" }, // purple
// // //   Processing: { color: "#3b82f6", bg: "#dbeafe" }, // blue
// // //   Shipped: { color: "#f59e0b", bg: "#fef3c7" }, // amber
// // //   Delivered: { color: "#10b981", bg: "#d1fae5" }, // emerald
// // //   Cancelled: { color: "#ef4444", bg: "#fee2e2" }, // red
// // //   Paid: { color: "#10b981", bg: "#d1fae5" }, // emerald
// // //   Failed: { color: "#ef4444", bg: "#fee2e2" }, // red
// // // };

// // // export default function OrderCard({ order, onViewDetails }: Props) {
// // //   return (
// // //     <View style={{
// // //       backgroundColor: "#ffffff",
// // //       borderRadius: 12,
// // //       marginBottom: 16,
// // //       padding: 16,
// // //       shadowColor: "#000",
// // //       shadowOpacity: 0.05,
// // //       shadowRadius: 8,
// // //       elevation: 2,
// // //     }}>
// // //       {/* Header with order number and status */}
// // //       <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
// // //         <Text style={{ fontSize: 16, fontWeight: "600", color: "#1f2937" }}>
// // //           Order #{order._id.slice(-6)}
// // //         </Text>
        
// // //         <View style={{ flexDirection: "row", gap: 8 }}>
// // //           <View style={{
// // //             backgroundColor: statusConfig[order.paymentStatus].bg,
// // //             paddingHorizontal: 8,
// // //             paddingVertical: 4,
// // //             borderRadius: 12,
// // //           }}>
// // //             <Text style={{
// // //               fontSize: 12,
// // //               fontWeight: "500",
// // //               color: statusConfig[order.paymentStatus].color
// // //             }}>
// // //               {order.paymentStatus}
// // //             </Text>
// // //           </View>
// // //           <View style={{
// // //             backgroundColor: statusConfig[order.deliveryStatus].bg,
// // //             paddingHorizontal: 8,
// // //             paddingVertical: 4,
// // //             borderRadius: 12,
// // //           }}>
// // //             <Text style={{
// // //               fontSize: 12,
// // //               fontWeight: "500",
// // //               color: statusConfig[order.deliveryStatus].color
// // //             }}>
// // //               {order.deliveryStatus}
// // //             </Text>
// // //           </View>
// // //         </View>
// // //       </View>

// // //       {/* Order date */}
// // //       <Text style={{
// // //         fontSize: 13,
// // //         color: "#6b7280",
// // //         marginBottom: 12
// // //       }}>
// // //         {new Date(order.createdAt).toLocaleDateString("en-US", {
// // //           month: "short",
// // //           day: "numeric",
// // //           year: "numeric",
// // //         })}
// // //       </Text>

// // //       {/* Order items preview */}
// // //       <View style={{ marginBottom: 12 }}>
// // //         {order.items.slice(0, 2).map((item) => (
// // //           <Text
// // //             key={item.productId}
// // //             style={{
// // //               fontSize: 14,
// // //               color: "#374151",
// // //               marginBottom: 4
// // //             }}
// // //           >
// // //             {item.name} × {item.quantity}
// // //           </Text>
// // //         ))}
// // //         {order.items.length > 2 && (
// // //           <Text style={{ fontSize: 13, color: "#9ca3af" }}>
// // //             +{order.items.length - 2} more items
// // //           </Text>
// // //         )}
// // //       </View>

// // //       {/* Footer with total and details */}
// // //       <View style={{
// // //         flexDirection: "row",
// // //         justifyContent: "space-between",
// // //         alignItems: "center",
// // //         borderTopWidth: 1,
// // //         borderTopColor: "#f3f4f6",
// // //         paddingTop: 12
// // //       }}>
// // //         <Text style={{ fontSize: 16, fontWeight: "600", color: "#1f2937" }}>
// // //           ${order.total.toFixed(2)}
// // //         </Text>
// // //         <TouchableOpacity
// // //           style={{ flexDirection: "row", alignItems: "center" }}
// // //           onPress={onViewDetails}
// // //         >
// // //           <Text style={{
// // //             fontSize: 14,
// // //             color: "#4f46e5",
// // //             marginRight: 4,
// // //             fontWeight: "500"
// // //           }}>
// // //             Details
// // //           </Text>
// // //           <Ionicons name="chevron-forward" size={16} color="#4f46e5" />
// // //         </TouchableOpacity>
// // //       </View>
// // //     </View>
// // //   );
// // // }



// // import React from "react";
// // import { View, Text, TouchableOpacity } from "react-native";
// // import { Ionicons } from "@expo/vector-icons";

// // type OrderItem = {
// //   productId: string;
// //   name: string;
// //   quantity: number;
// // };

// // type Order = {
// //   _id: string;
// //   deliveryStatus: "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
// //   paymentStatus: "Pending" | "Paid" | "Failed";
// //   total: number;
// //   createdAt: string;
// //   items: OrderItem[];
// // };

// // type Props = {
// //   order: Order;
// //   onViewDetails: () => void;
// // };

// // const statusConfig = {
// //   Pending: { color: "#8b5cf6", bg: "#f3e8ff" },
// //   Processing: { color: "#3b82f6", bg: "#dbeafe" },
// //   Shipped: { color: "#f59e0b", bg: "#fef3c7" },
// //   Delivered: { color: "#10b981", bg: "#d1fae5" },
// //   Cancelled: { color: "#ef4444", bg: "#fee2e2" },
// //   Paid: { color: "#10b981", bg: "#d1fae5" },
// //   Failed: { color: "#ef4444", bg: "#fee2e2" },
// // };

// // export default function OrderCard({ order, onViewDetails }: Props) {
// //   return (
// //     <View style={{
// //       backgroundColor: "#ffffff",
// //       borderRadius: 12,
// //       marginBottom: 16,
// //       padding: 16,
// //       shadowColor: "#000",
// //       shadowOpacity: 0.05,
// //       shadowRadius: 8,
// //       elevation: 2,
// //     }}>
// //       {/* ...existing code... */}
// //       <View style={{
// //         flexDirection: "row",
// //         justifyContent: "space-between",
// //         alignItems: "center",
// //         borderTopWidth: 1,
// //         borderTopColor: "#f3f4f6",
// //         paddingTop: 12
// //       }}>
// //         <Text style={{ fontSize: 16, fontWeight: "600", color: "#1f2937" }}>
// //           ${order.total.toFixed(2)}
// //         </Text>
// //         <TouchableOpacity
// //           style={{ flexDirection: "row", alignItems: "center" }}
// //           onPress={onViewDetails}
// //         >
// //           <Text style={{
// //             fontSize: 14,
// //             color: "#4f46e5",
// //             marginRight: 4,
// //             fontWeight: "500"
// //           }}>
// //             Details
// //           </Text>
// //           <Ionicons name="chevron-forward" size={16} color="#4f46e5" />
// //         </TouchableOpacity>
// //       </View>
// //     </View>
// //   );
// // }


// import React from "react";
// import { View, Text, TouchableOpacity } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import type { Order } from "../../types/Order"; // <-- Use shared type

// type Props = {
//   order: Order;
//   onViewDetails: () => void;
// };

// const statusConfig = {
//   Pending: { color: "#8b5cf6", bg: "#f3e8ff" },
//   Processing: { color: "#3b82f6", bg: "#dbeafe" },
//   Shipped: { color: "#f59e0b", bg: "#fef3c7" },
//   Delivered: { color: "#10b981", bg: "#d1fae5" },
//   Cancelled: { color: "#ef4444", bg: "#fee2e2" },
//   Paid: { color: "#10b981", bg: "#d1fae5" },
//   Failed: { color: "#ef4444", bg: "#fee2e2" },
// };

// export default function OrderCard({ order, onViewDetails }: Props) {
//   return (
//     <View style={{
//       backgroundColor: "#ffffff",
//       borderRadius: 12,
//       marginBottom: 16,
//       padding: 16,
//       shadowColor: "#000",
//       shadowOpacity: 0.05,
//       shadowRadius: 8,
//       elevation: 2,
//     }}>
//       {/* Header with order number and status */}
//       <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
//         <Text style={{ fontSize: 16, fontWeight: "600", color: "#1f2937" }}>
//           Order #{order._id.slice(-6)}
//         </Text>
//         <View style={{ flexDirection: "row", gap: 8 }}>
//           <View style={{
//             backgroundColor: statusConfig[order.paymentStatus].bg,
//             paddingHorizontal: 8,
//             paddingVertical: 4,
//             borderRadius: 12,
//           }}>
//             <Text style={{
//               fontSize: 12,
//               fontWeight: "500",
//               color: statusConfig[order.paymentStatus].color
//             }}>
//               {order.paymentStatus}
//             </Text>
//           </View>
//           <View style={{
//             backgroundColor: statusConfig[order.deliveryStatus].bg,
//             paddingHorizontal: 8,
//             paddingVertical: 4,
//             borderRadius: 12,
//           }}>
//             <Text style={{
//               fontSize: 12,
//               fontWeight: "500",
//               color: statusConfig[order.deliveryStatus].color
//             }}>
//               {order.deliveryStatus}
//             </Text>
//           </View>
//         </View>
//       </View>
//       {/* Order date */}
//       <Text style={{
//         fontSize: 13,
//         color: "#6b7280",
//         marginBottom: 12
//       }}>
//         {new Date(order.createdAt).toLocaleDateString("en-US", {
//           month: "short",
//           day: "numeric",
//           year: "numeric",
//         })}
//       </Text>
//       {/* Order items preview */}
//       <View style={{ marginBottom: 12 }}>
//         {order.items.slice(0, 2).map((item) => (
//           <Text
//             key={item.productId}
//             style={{
//               fontSize: 14,
//               color: "#374151",
//               marginBottom: 4
//             }}
//           >
//             {item.name} × {item.quantity}
//           </Text>
//         ))}
//         {order.items.length > 2 && (
//           <Text style={{ fontSize: 13, color: "#9ca3af" }}>
//             +{order.items.length - 2} more items
//           </Text>
//         )}
//       </View>
//       {/* Footer with total and details */}
//       <View style={{
//         flexDirection: "row",
//         justifyContent: "space-between",
//         alignItems: "center",
//         borderTopWidth: 1,
//         borderTopColor: "#f3f4f6",
//         paddingTop: 12
//       }}>
//         <Text style={{ fontSize: 16, fontWeight: "600", color: "#1f2937" }}>
//           ${order.total.toFixed(2)}
//         </Text>
//         <TouchableOpacity
//           style={{ flexDirection: "row", alignItems: "center" }}
//           onPress={onViewDetails}
//         >
//           <Text style={{
//             fontSize: 14,
//             color: "#4f46e5",
//             marginRight: 4,
//             fontWeight: "500"
//           }}>
//             Details
//           </Text>
//           <Ionicons name="chevron-forward" size={16} color="#4f46e5" />
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// }