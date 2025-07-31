import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Image, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useOrders } from "../../../context/OrderContext";
import { Ionicons } from "@expo/vector-icons";
import type { Order, OrderItem } from "../../../types/Order";
import { useTheme } from "@/context/ThemeContext";
import Colors from "@/constants/Colors";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";

type IoniconName = keyof typeof Ionicons.glyphMap;

// Add this helper function after your imports
const extractUrlFromImageString = (imageString: string): string => {
  try {
    console.log('Processing image string:', imageString);

    // Try to extract the URL from the string using regex
    const urlMatch = imageString.match(/url: '([^']+)'/);
    if (urlMatch && urlMatch[1]) {
      console.log('Extracted URL from pattern:', urlMatch[1]);
      return urlMatch[1];
    }

    // Try alternative patterns
    const urlMatch2 = imageString.match(/url:\s*"([^"]+)"/);
    if (urlMatch2 && urlMatch2[1]) {
      console.log('Extracted URL from alternative pattern:', urlMatch2[1]);
      return urlMatch2[1];
    }

    // If that fails and the string looks like a direct URL
    if (imageString.startsWith('http')) {
      console.log('Using direct URL:', imageString);
      return imageString;
    }

    // Try to parse as JSON in case it's a stringified object
    try {
      const parsed = JSON.parse(imageString);
      if (parsed.url) {
        console.log('Extracted URL from JSON:', parsed.url);
        return parsed.url;
      }
    } catch (jsonError) {
      // Not JSON, continue
    }

    console.log('Could not extract URL, using placeholder');
    // Default placeholder if we can't extract a valid URL
    return 'https://via.placeholder.com/40';
  } catch (error) {
    console.log('Error parsing image string:', error);
    return 'https://via.placeholder.com/40';
  }
};

const statusConfig: Record<string, { color: string; icon: IoniconName }> = {
  Pending: { color: Colors.common.info, icon: "time-outline" },
  Processing: { color: Colors.common.warning, icon: "sync-outline" },
  Shipped: { color: Colors.primary, icon: "boat-outline" },
  Delivered: { color: Colors.common.success, icon: "checkmark-done-outline" },
  Cancelled: { color: Colors.common.error, icon: "close-outline" },
  Paid: { color: Colors.common.success, icon: "card-outline" },
  Failed: { color: Colors.common.error, icon: "alert-circle-outline" },
};

export default function OrderDetailsPage() {
  const { orderId } = useLocalSearchParams();
  const { getOrderById, cancelOrder } = useOrders();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const { isDark } = useTheme();
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const theme = isDark ? Colors.dark : Colors.light;
  const common = Colors.common;
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        if (orderId) {
          const orderData = await getOrderById(orderId as string);
          console.log('Fetched order data:', JSON.stringify(orderData, null, 2));
          console.log('Order items:', orderData?.items);
          setOrder(orderData);
        }
      } catch (error) {
        console.error("Error fetching order:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  function extractUrlFromImageField(imageField: string) {
    // This regex grabs whatever is between url: '…'
    const match = imageField.match(/url:\s*'([^']+)'/);
    return match ? match[1] : undefined;
  }

  const handleCancel = async () => {
    if (!order) return;

    try {
      setCancelling(true);
      await cancelOrder(order._id);
      const updatedOrder = await getOrderById(order._id);
      setOrder(updatedOrder);
    } catch (error) {
      console.error("Error during order cancellation:", error);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: theme.background }}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text className="mt-4" style={{ color: theme.text }}>Loading order details...</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View className="flex-1 items-center justify-center p-8" style={{ backgroundColor: theme.background }}>
        <Ionicons name="alert-circle-outline" size={48} color={theme.secondaryText} />
        <Text className="text-lg mt-4 text-center" style={{ color: theme.text }}>
          Order not found
        </Text>
        <TouchableOpacity
          className="mt-6 px-6 py-3 rounded-xl"
          style={{ backgroundColor: Colors.primary }}
          onPress={() => router.back()}
        >
          <Text className="text-white font-medium">Back to Orders</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      {/* Header */}
      <View
        className="flex-row items-center p-4 border-b"
        style={{
          backgroundColor: theme.card,
          borderColor: theme.border
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 rounded-full"
          style={{ backgroundColor: theme.inputBackground }}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color={theme.text}
          />
        </TouchableOpacity>
        <Text
          className="text-xl font-bold ml-4"
          style={{ color: theme.text }}
        >
          Order Details
        </Text>
      </View>

      <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
        {/* Order Status Overview */}
        <View
          className="rounded-xl p-5 mb-5"
          style={{ backgroundColor: theme.card }}
        >
          <Text
            className="text-lg font-bold mb-4"
            style={{ color: theme.text }}
          >
            Order #{order._id.slice(-6).toUpperCase()}
          </Text>

          <Text
            className="mb-4 text-sm"
            style={{ color: theme.secondaryText }}
          >
            Placed on {formatDate(order.createdAt)}
          </Text>

          {/* Enhanced Status Indicators */}
          <View className="flex-row justify-between mb-4">
            <View className="items-center flex-1">
              <View
                className="w-12 h-12 rounded-full items-center justify-center mb-2"
                style={{ backgroundColor: theme.inputBackground }}
              >
                <Ionicons
                  name="card-outline"
                  size={24}
                  color={statusConfig[order.paymentStatus].color}
                />
              </View>
              <Text
                className="text-center text-sm font-medium"
                style={{ color: theme.text }}
              >
                Payment
              </Text>
              <Text
                className="text-center text-sm mt-1"
                style={{ color: statusConfig[order.paymentStatus].color }}
              >
                {order.paymentStatus}
              </Text>
            </View>

            <View className="items-center flex-1">
              <View
                className="w-12 h-12 rounded-full items-center justify-center mb-2"
                style={{ backgroundColor: theme.inputBackground }}
              >
                <Ionicons
                  name={statusConfig[order.deliveryStatus].icon}
                  size={24}
                  color={statusConfig[order.deliveryStatus].color}
                />
              </View>
              <Text
                className="text-center text-sm font-medium"
                style={{ color: theme.text }}
              >
                Delivery
              </Text>
              <Text
                className="text-center text-sm mt-1"
                style={{ color: statusConfig[order.deliveryStatus].color }}
              >
                {order.deliveryStatus}
              </Text>
            </View>
          </View>

          {/* Order Progress Bar */}
          {/* <View className="relative mb-6"> */}
          {/* <View 
              className="h-1.5 rounded-full absolute top-1/2 -mt-0.75 left-0 right-0"
              style={{ backgroundColor: theme.inputBackground }}
            />
            <View 
              className="h-1.5 rounded-full absolute top-1/2 -mt-0.75 left-0"
              style={{ 
                backgroundColor: Colors.primary,
                width: order.deliveryStatus === "Delivered" ? "100%" : 
                       order.deliveryStatus === "Shipped" ? "66%" : 
                       order.deliveryStatus === "Processing" ? "33%" : "0%"
              }}
            /> */}
          {/* <View className="flex-row justify-between">
              {["Pending", "Processing", "Shipped", "Delivered"].map((status, index) => (
                <View key={status} className="items-center">
                  <View 
                    className={`w-8 h-8 rounded-full items-center justify-center mb-2 ${
                      index <= ["Pending", "Processing", "Shipped", "Delivered"].indexOf(order.deliveryStatus) 
                        ? "border-2 border-white shadow-md"
                        : ""
                    }`}
                    style={{ 
                      backgroundColor: index <= ["Pending", "Processing", "Shipped", "Delivered"].indexOf(order.deliveryStatus) 
                        ? Colors.primary 
                        : theme.inputBackground,
                      transform: [{ scale: order.deliveryStatus === status ? 1.2 : 1 }]
                    }}
                  >
                    {index <= ["Pending", "Processing", "Shipped", "Delivered"].indexOf(order.deliveryStatus) && (
                      <Ionicons 
                        name="checkmark" 
                        size={16} 
                        color={common.white} 
                      />
                    )}
                  </View>
                  <Text 
                    className="text-xs text-center" 
                    style={{ 
                      color: order.deliveryStatus === status ? theme.text : theme.secondaryText,
                      fontWeight: order.deliveryStatus === status ? "bold" : "normal"
                    }}
                  >
                    {status}
                  </Text>
                </View>
              ))}
            </View> */}
          {/* </View> */}

          {/* Customer Info */}
          <View className="space-y-3 mt-4">
            <View className="flex-row items-center">
              <Ionicons
                name="person-outline"
                size={18}
                color={theme.secondaryText}
                className="mr-3"
              />
              <Text
                className="text-base"
                style={{ color: theme.text }}
              >
                {order.userEmail}
              </Text>
            </View>

            <View className="flex-row items-center">
              <Ionicons
                name="call-outline"
                size={18}
                color={theme.secondaryText}
                className="mr-3"
              />
              <Text
                className="text-base"
                style={{ color: theme.text }}
              >
                {order.phone}
              </Text>
            </View>

            <View className="flex-row items-center">
              <Ionicons
                name="wallet-outline"
                size={18}
                color={theme.secondaryText}
                className="mr-3"
              />
              <Text
                className="text-base"
                style={{ color: theme.text }}
              >
                {order.paymentMethod}
              </Text>
            </View>
          </View>
        </View>

        {/* Order Items */}
        <View
          className="rounded-xl p-5 mb-5"
          style={{ backgroundColor: theme.card }}
        >
          <Text
            className="text-lg font-bold mb-4"
            style={{ color: theme.text }}
          >
            Order Items
          </Text>

          {order.items.map((item, idx) => (
            <View
              key={
                typeof item.productId === "object"
                  ? item.productId._id
                  : item.productId || idx
              }
              className="flex-row items-center justify-between py-3 border-b"
              style={{ borderColor: theme.border }}
            >
              <View className="flex-row items-center flex-1">
                {item.image ? (
                  <Image
                    source={{ uri: extractUrlFromImageString(item.image) }}
                    style={{ width: 40, height: 40, borderRadius: 6, marginRight: 10 }}
                    onError={(error) => console.log('Image load error:', error.nativeEvent.error)}
                  />
                ) : (
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 6,
                      marginRight: 10,
                      backgroundColor: theme.inputBackground,
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Ionicons
                      name="image-outline"
                      size={20}
                      color={theme.secondaryText}
                    />
                  </View>
                )}
                <View>
                  <Text
                    className="font-medium"
                    style={{ color: theme.text }}
                  >
                    {item.name}
                  </Text>
                  <Text
                    className="text-sm"
                    style={{ color: theme.secondaryText }}
                  >
                    Qty: {item.quantity}
                  </Text>
                </View>
              </View>
              <Text
                className="font-medium"
                style={{ color: theme.text }}
              >
                Rs {(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
        </View>

        {/* Order Summary */}
        <View
          className="rounded-xl p-5 mb-5"
          style={{ backgroundColor: theme.card }}
        >
          <Text
            className="text-lg font-bold mb-4"
            style={{ color: theme.text }}
          >
            Payment Summary
          </Text>

          <View className="space-y-3">
            <View className="flex-row justify-between items-center py-1.5">
              <Text
                className="text-base"
                style={{ color: theme.secondaryText }}
              >
                Subtotal
              </Text>
              <Text
                className="text-base"
                style={{ color: theme.text }}
              >
                Rs {order.subtotal.toFixed(2)}
              </Text>
            </View>

            <View className="flex-row justify-between items-center py-1.5">
              <Text
                className="text-base"
                style={{ color: theme.secondaryText }}
              >
                Shipping
              </Text>
              <Text
                className="text-base"
                style={{ color: theme.text }}
              >
                Rs {order.shippingPrice.toFixed(2)}
              </Text>
            </View>

            <View className="flex-row justify-between items-center py-1.5">
              <Text
                className="text-base"
                style={{ color: theme.secondaryText }}
              >
                Tax
              </Text>
              <Text
                className="text-base"
                style={{ color: theme.text }}
              >
                Rs {order.tax.toFixed(2)}
              </Text>
            </View>

            <View
              className="pt-3 mt-2"
              style={{ borderTopWidth: 1, borderColor: theme.border }}
            >
              <View className="flex-row justify-between items-center py-2">
                <Text
                  className="text-base font-bold"
                  style={{ color: theme.text }}
                >
                  Total
                </Text>
                <Text
                  className="text-base font-bold"
                  style={{ color: theme.text }}
                >
                  Rs {order.total.toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Shipping Information */}
        <View
          className="rounded-xl p-5 mb-5"
          style={{ backgroundColor: theme.card }}
        >
          <View className="flex-row items-center mb-4">
            <Ionicons
              name="location-outline"
              size={20}
              color={Colors.primary}
              className="mr-2"
            />
            <Text
              className="text-lg font-bold"
              style={{ color: theme.text }}
            >
              Shipping Address
            </Text>
          </View>

          <View className="space-y-3">
            <View className="flex-row">
              <View className="flex-1">
                <Text
                  className="text-base"
                  style={{ color: theme.text }}
                >
                  {order.shippingAddress.address}
                </Text>
                <Text
                  className="text-base mt-1"
                  style={{ color: theme.text }}
                >
                  {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                </Text>
                <Text
                  className="text-base mt-1"
                  style={{ color: theme.text }}
                >
                  {order.shippingAddress.country}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View
        className="p-4 border-t"
        style={{
          backgroundColor: theme.card,
          borderColor: theme.border
        }}
      >
        {order.deliveryStatus === "Pending" ? (
          <>
            <TouchableOpacity
              className="py-3.5 rounded-xl items-center mb-3 flex-row justify-center"
              style={{ backgroundColor: Colors.common.error }}
              onPress={() => setShowCancelConfirm(true)}
              disabled={cancelling}
            >
              {cancelling ? (
                <ActivityIndicator color={common.white} className="mr-2" />
              ) : (
                <Ionicons
                  name="close-circle-outline"
                  size={20}
                  color={common.white}
                  className="mr-2"
                />
              )}
              <Text className="text-white font-medium text-base">
                {cancelling ? "Cancelling..." : "Cancel Order"}
              </Text>
            </TouchableOpacity>
            {/* ConfirmDialog for cancel order confirmation */}
            <ConfirmDialog
              visible={showCancelConfirm}
              title="Cancel Order?"
              description="Are you sure you want to cancel this order? This action cannot be undone."
              iconType="danger"
              confirmLabel="Cancel Order"
              cancelLabel="Keep Order"
              onConfirm={async () => {
                setShowCancelConfirm(false);
                await handleCancel();
              }}
              onCancel={() => setShowCancelConfirm(false)}
              loading={cancelling}
            />
          </>
        ) : null}
        <TouchableOpacity
          className="py-3.5 rounded-xl items-center flex-row justify-center"
          style={{ backgroundColor: theme.inputBackground }}
          onPress={() => router.back()}
        >
          <Ionicons
            name="list-outline"
            size={20}
            color={theme.text}
            className="mr-2"
          />
          <Text
            className="font-medium text-base"
            style={{ color: theme.text }}
          >
            Back to Orders
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}