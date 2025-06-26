import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useOrders } from "../../../context/OrderContext";
import { Ionicons } from "@expo/vector-icons";
import type { Order, OrderItem } from "../../../types/Order";
type IoniconName = keyof typeof Ionicons.glyphMap;

// Add this helper function after your imports
const extractUrlFromImageString = (imageString: string): string => {
  try {
    // Try to extract the URL from the string using regex
    const urlMatch = imageString.match(/url: '([^']+)'/);
    if (urlMatch && urlMatch[1]) {
      return urlMatch[1];
    }
    
    // If that fails and the string looks like a direct URL
    if (imageString.startsWith('http')) {
      return imageString;
    }
    
    // Default placeholder if we can't extract a valid URL
    return 'https://via.placeholder.com/40';
  } catch (error) {
    console.log('Error parsing image string:', error);
    return 'https://via.placeholder.com/40';
  }
};

const statusConfig: Record<string, { text: string; bg: string; icon: IoniconName }> = {
  Pending: { text: "text-purple-800", bg: "bg-purple-100", icon: "time-outline" },
  Processing: { text: "text-blue-800", bg: "bg-blue-100", icon: "sync-outline" },
  Shipped: { text: "text-amber-800", bg: "bg-amber-100", icon: "boat-outline" },
  Delivered: { text: "text-emerald-800", bg: "bg-emerald-100", icon: "checkmark-done-outline" },
  Cancelled: { text: "text-red-800", bg: "bg-red-100", icon: "close-outline" },
  Paid: { text: "text-emerald-800", bg: "bg-emerald-100", icon: "card-outline" },
  Failed: { text: "text-red-800", bg: "bg-red-100", icon: "alert-circle-outline" },
};

export default function OrderDetailsPage() {
  const { orderId } = useLocalSearchParams();
  const { getOrderById, cancelOrder } = useOrders();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (orderId) {
      getOrderById(orderId as string).then(setOrder);
      }
        console.log('====================================');
        console.log(`order is ${JSON.stringify(order)}`);
      console.log('====================================');
      
  }, [orderId]);

  // const handleCancel = async () => {
  //   await cancelOrder(order?._id || "");
  //   router.back();
  // };
  const handleCancel = async () => {
    if (!order) return;
    
    try {
      // Call cancelOrder without expecting a return value
      await cancelOrder(order._id);
      
      // After cancellation, fetch the latest order data
      const updatedOrder = await getOrderById(order._id);
      
      // Update the local state with the updated order
      setOrder(updatedOrder);
      
    } catch (error) {
      console.error("Error during order cancellation:", error);
    }
  };
    if (!order) {
      
    return (
      <View className="flex-1 items-center justify-center p-8">
        <Text className="text-lg text-gray-500">Order not found</Text>
      </View>
    );
  }
  order.items.forEach(item => {
    console.log(item.image); // or console.log(item.image?.url);
  });
    return (
        <View className="flex-1 bg-gray-50 relative">
    <ScrollView className="bg-gray-50 flex-1 p-4">
      {/* Order Header */}
      <View className="bg-white rounded-lg p-4 shadow-sm mb-4">
        <View className="flex-row justify-between items-start mb-3">
          <View>
            <Text className="text-xl font-bold text-gray-900">
              Order #{order._id.slice(-6).toUpperCase()}
            </Text>
            <Text className="text-gray-500 mt-1">
            {new Date(order.createdAt).toLocaleString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
            })}
            </Text>
          </View>
          <View className="flex-col items-end space-y-2">
            <View className={`px-3 py-1 rounded-full ${statusConfig[order.paymentStatus].bg} flex-row items-center`}>
              <Ionicons 
                name={statusConfig[order.paymentStatus].icon} 
                size={16} 
                className={`mr-1 ${statusConfig[order.paymentStatus].text}`} 
              />
              <Text className={`text-sm font-medium ${statusConfig[order.paymentStatus].text}`}>
                {order.paymentStatus}
              </Text>
            </View>
            <View className={`px-3 py-1 rounded-full ${statusConfig[order.deliveryStatus].bg} flex-row items-center`}>
              <Ionicons 
                name={statusConfig[order.deliveryStatus].icon} 
                size={16} 
                className={`mr-1 ${statusConfig[order.deliveryStatus].text}`} 
              />
              <Text className={`text-sm font-medium ${statusConfig[order.deliveryStatus].text}`}>
                {order.deliveryStatus}
              </Text>
            </View>
          </View>
        </View>
        <Text className="text-gray-600">Order ID: {order._id}</Text>
        <Text className="text-gray-600">User Email: {order.userEmail}</Text>
        <Text className="text-gray-600">Customer ID: {order.customerId || "-"}</Text>
        <Text className="text-gray-600">Phone: {order.phone}</Text>
        <Text className="text-gray-600">Payment Method: {order.paymentMethod}</Text>
        <Text className="text-gray-600">Payment Intent ID: {order.paymentIntentId || "-"}</Text>
        <Text className="text-gray-600">Delivered At: {order.deliveredAt ? new Date(order.deliveredAt).toLocaleString() : "-"}</Text>
        {order.paymentDetails?.receiptUrl && (
          <TouchableOpacity
            className="mt-2"
            // onPress={() => router.push(order.paymentDetails.receiptUrl)}
          >
            <Text className="text-indigo-600 underline">View Payment Receipt</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Order Items */}
      <View className="bg-white rounded-lg p-4 shadow-sm mb-4">
        <Text className="text-lg font-semibold text-gray-900 mb-3">Order Items</Text>
        
              {order.items.map((item, idx) => (
            
          <View key={
            typeof item.productId === "object"
              ? item.productId._id
              : item.productId || idx
          } className="flex-row items-center justify-between py-3 border-b border-gray-100">
            <View className="flex-row items-center flex-1">
              {/* {item.image && (
                <Image
                  source={{ uri: item.image }}
                  style={{ width: 40, height: 40, borderRadius: 6, marginRight: 10 }}
                />
              )} */}
                    
                    {item.image && (
  <Image
    source={{ 
      uri: typeof item.image === 'string' 
        ? extractUrlFromImageString(item.image)
        : (item.image && typeof item.image === 'object' && 'url' in item.image)
          ? item.image.url
          : 'https://via.placeholder.com/40'
    }}
    style={{ width: 40, height: 40, borderRadius: 6, marginRight: 10 }}
  />
)}
              <View>
                <Text className="text-gray-900 font-medium">{item.name}</Text>
                <Text className="text-gray-500 text-sm">Qty: {item.quantity}</Text>
              </View>
            </View>
            <Text className="font-medium text-gray-900">
              ${(item.price * item.quantity).toFixed(2)}
            </Text>
          </View>
        ))}
      </View>

      {/* Order Summary */}
      <View className="bg-white rounded-lg p-4 shadow-sm mb-4">
        <Text className="text-lg font-semibold text-gray-900 mb-3">Order Summary</Text>
        <View className="space-y-2">
          <View className="flex-row justify-between">
            <Text className="text-gray-600">Subtotal</Text>
            <Text className="text-gray-900">${order.subtotal.toFixed(2)}</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-gray-600">Shipping</Text>
            <Text className="text-gray-900">${order.shippingPrice.toFixed(2)}</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-gray-600">Tax</Text>
            <Text className="text-gray-900">${order.tax.toFixed(2)}</Text>
          </View>
          <View className="border-t border-gray-200 pt-2 mt-2">
            <View className="flex-row justify-between">
              <Text className="font-semibold text-gray-900">Total</Text>
              <Text className="font-semibold text-gray-900">${order.total.toFixed(2)}</Text>
            </View>
          </View>
        </View>
      </View>

          {/* Shipping Information */}
          <View className="bg-white rounded-lg p-4 shadow-sm mb-6">
  <Text className="text-lg font-semibold text-gray-900 mb-3">
    <Ionicons name="location-outline" size={20} color="#6366f1" /> Shipping Information
  </Text>
  <View className="flex-row items-center mb-2">
    <Ionicons name="home-outline" size={18} color="#6b7280" style={{ marginRight: 8 }} />
    <View>
      <Text className="text-xs text-gray-500">Address</Text>
      <Text className="text-base text-gray-900 font-medium">{order.shippingAddress.address}</Text>
    </View>
  </View>
  <View className="flex-row items-center mb-2">
    <Ionicons name="business-outline" size={18} color="#6b7280" style={{ marginRight: 8 }} />
    <View>
      <Text className="text-xs text-gray-500">City</Text>
      <Text className="text-base text-gray-900">{order.shippingAddress.city}</Text>
    </View>
  </View>
  <View className="flex-row items-center mb-2">
    <Ionicons name="mail-outline" size={18} color="#6b7280" style={{ marginRight: 8 }} />
    <View>
      <Text className="text-xs text-gray-500">Postal Code</Text>
      <Text className="text-base text-gray-900">{order.shippingAddress.postalCode}</Text>
    </View>
  </View>
  <View className="flex-row items-center mb-2">
    <Ionicons name="flag-outline" size={18} color="#6b7280" style={{ marginRight: 8 }} />
    <View>
      <Text className="text-xs text-gray-500">Country</Text>
      <Text className="text-base text-gray-900">{order.shippingAddress.country}</Text>
    </View>
  </View>
  <View className="flex-row items-center">
    <Ionicons name="call-outline" size={18} color="#6b7280" style={{ marginRight: 8 }} />
    <View>
      <Text className="text-xs text-gray-500">Phone</Text>
      <Text className="text-base text-gray-900">{order.phone}</Text>
    </View>
  </View>
</View>

      {/* Actions */}
      
      </ScrollView>
      <View className="space-y-3 mb-6">
        {order.deliveryStatus === "Pending" && (
          <TouchableOpacity
            className="bg-red-600 py-3 rounded-lg items-center"
            onPress={handleCancel}
          >
            <Text className="text-white font-medium">Cancel Order</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          className="border border-gray-300 py-3 rounded-lg items-center"
          onPress={() => router.back()}
        >
          <Text className="text-gray-700 font-medium">Back to Orders</Text>
        </TouchableOpacity>
            </View>
            
            </View>
  );
}