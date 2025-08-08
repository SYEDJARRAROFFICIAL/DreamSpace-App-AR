import React from "react";
import { View, Text, TouchableOpacity, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Order } from "../../types/Order";
import { useTheme } from "@/context/ThemeContext";
import Colors from "@/constants/Colors";
import { createPlatformShadow } from "@/utils/platformStyles";

type Props = {
  order: Order;
  handleViewDetails: () => void;
};

export default function OrderCard({ order, handleViewDetails }: Props) {
  const { isDark } = useTheme();
  const theme = isDark ? Colors.dark : Colors.light;
  const status = order.deliveryStatus.toLowerCase();
  
  // Enhanced status configuration with theme-specific colors
  type StatusType = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'default';
  
  const statusConfig = {
    pending: {
      icon: "time-outline" as const,
      color: Colors.common.warning,
      bg: isDark ? Colors.dark.card : Colors.light.card,
      border: Colors.common.warning
    },
    processing: {
      icon: "sync-outline" as const,
      color: Colors.common.info,
      bg: isDark ? Colors.dark.card : Colors.light.card,
      border: Colors.common.info
    },
    shipped: {
      icon: "boat-outline" as const,
      color: Colors.common.info,
      bg: isDark ? Colors.dark.card : Colors.light.card,
      border: Colors.common.info
    },
    delivered: {
      icon: "checkmark-done" as const,
      color: Colors.common.success,
      bg: isDark ? Colors.dark.card : Colors.light.card,
      border: Colors.common.success
    },
    cancelled: {
      icon: "close-circle" as const,
      color: Colors.common.error,
      bg: isDark ? Colors.dark.card : Colors.light.card,
      border: Colors.common.error
    },
    default: {
      icon: "help-circle" as const,
      color: theme.secondaryText,
      bg: isDark ? Colors.dark.card : Colors.light.card,
      border: theme.border
    }
  };

  const statusData = statusConfig[status as StatusType] || statusConfig.default;
  const formattedDate = new Date(order.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  return (
    <View className={`
      rounded-2xl mb-5 p-5 
      ${isDark 
        ? "bg-dark-card" 
        : "bg-light-card"}
      border ${isDark ? "border-dark-border" : "border-light-border"}
    `}
    style={{
      ...createPlatformShadow({
        shadowColor: isDark ? "#000" : "#888",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.2,
        shadowRadius: 4,
        elevation: 3,
      }),
    }}
  >
      {/* Header */}
      <View className="flex-row justify-between items-center mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
        <View className="flex-row items-center">
          <Ionicons 
            name="receipt-outline" 
            size={18} 
            color={theme.secondaryText} 
          />
          <Text 
            className="font-bold text-base ml-2"
            style={{ color: theme.text }}
          >
            Order #{order._id.slice(-6).toUpperCase()}
          </Text>
        </View>
        <Text 
          className="text-sm"
          style={{ color: theme.secondaryText }}
        >
          {formattedDate}
        </Text>
      </View>

      {/* Status Badge with improved styling */}
      <View 
        className="flex-row items-center self-start px-3 py-1.5 rounded-full mb-5"
        style={{ 
          backgroundColor: statusData.bg,
          borderWidth: 1,
          borderColor: statusData.border
        }}
      >
        <Ionicons 
          name={statusData.icon} 
          size={16} 
          color={statusData.color} 
        />
        <Text 
          className="font-semibold text-sm ml-2 capitalize"
          style={{ color: statusData.color }}
        >
          {order.deliveryStatus}
        </Text>
      </View>

      {/* Enhanced Order Summary */}
      <View 
        className="flex-row justify-between items-center rounded-xl p-3 mb-5"
        style={{ backgroundColor: isDark ? Colors.dark.inputBackground : Colors.light.inputBackground }}
      >
        <View className="flex-row items-center">
          <Ionicons 
            name="cart-outline" 
            size={16} 
            color={theme.secondaryText} 
          />
          <Text 
            className="ml-2"
            style={{ color: theme.text }}
          >
            {order.items.length} {order.items.length === 1 ? "item" : "items"}
          </Text>
        </View>
        
        <View className="h-4 w-px bg-gray-300 dark:bg-gray-600 mx-3" />
        
        <View className="flex-row items-center">
          <Ionicons 
            name="cash-outline" 
            size={16} 
            color={theme.secondaryText} 
          />
          <Text 
            className="ml-2 font-bold"
            style={{ color: theme.text }}
          >
            Rs {order.total.toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Items Preview with improved visual hierarchy */}
      <View className="mb-4">
        <Text 
          className="font-medium mb-2"
          style={{ color: theme.secondaryText }}
        >
          Items:
        </Text>
        {order.items.slice(0, 3).map((item, index) => (
          <View key={index} className="flex-row items-center mb-2">
            <View 
              className="w-2 h-2 rounded-full mr-2" 
              style={{ backgroundColor: Colors.primaryLight }}
            />
            <Text 
              className="flex-1"
              style={{ color: theme.text }}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.name}
            </Text>
            <Text 
              className="ml-2"
              style={{ color: theme.secondaryText }}
            >
              ×{item.quantity}
            </Text>
          </View>
        ))}
        {order.items.length > 3 && (
          <Text 
            className="text-sm mt-1"
            style={{ color: theme.secondaryText }}
          >
            +{order.items.length - 3} more items
          </Text>
        )}
      </View>

      {/* Enhanced Action Button */}
      <TouchableOpacity
        className={`
          mt-2 py-3 rounded-xl flex-row 
          items-center justify-center space-x-2
        `}
        style={{
          backgroundColor: Colors.primary,
          ...createPlatformShadow({
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 3,
          }),
        }}
        onPress={handleViewDetails}
        activeOpacity={0.85}
      >
        <Text className="text-common-white font-semibold text-base">
          View Details
        </Text>
        <Ionicons 
          name="arrow-forward" 
          size={18} 
          color={Colors.common.white} 
        />
      </TouchableOpacity>
    </View>
  );
}

// import React from "react";
// import { View, Text, TouchableOpacity } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import type { Order } from "../../types/Order";
// import Colors from "@/constants/Colors";

// type Props = {
//   order: Order;
//   handleViewDetails: () => void;
// };

// export default function OrderCard({ order, handleViewDetails }: Props) {
//   return (
//     <View style={{
//       backgroundColor: "#fff",
//       borderRadius: 12,
//       marginBottom: 16,
//       padding: 16,
//       elevation: 2,
//     }}>
//       <Text style={{ fontWeight: "bold" }}>Order #{order._id.slice(-6)}</Text>
//       <Text>Status: {order.deliveryStatus}</Text>
//       <Text>Total: Rs {order.total.toFixed(2)}</Text>
//       <TouchableOpacity
//         style={{ marginTop: 10,  backgroundColor: Colors.primary,padding: 10, borderRadius: 8 }}
//         onPress={handleViewDetails}
//       >
//         <Text style={{ textAlign: "center" }}>View Details</Text>
//       </TouchableOpacity>
//     </View>
//   );
// }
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
// // //           Rs {order.total.toFixed(2)}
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
// //           Rs {order.total.toFixed(2)}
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
//           Rs {order.total.toFixed(2)}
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