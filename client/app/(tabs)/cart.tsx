import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { Minus, Plus, Trash2 } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import Button from "../../components/ui/Button";
import { useCart } from "../../context/CartContext";
import { CartItem } from "../../types";
import clsx from "clsx";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { refreshInProgress } from "@/api/apiClient";

export default function CartScreen(): React.ReactNode {
  const { isDark } = useTheme();
  const {
    items,
    removeFromCart,
    updateQuantity,
    subtotal,
    taxAmount,
    shippingCost,
    totalPrice,
    fetchCart,
    loading
  } = useCart();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [itemLoading, setItemLoading] = useState<{ [key: string]: boolean }>({}); // Per-item loading state
  const insets = useSafeAreaInsets();

  useEffect(() => {
    fetchCart().catch((err) => {
      console.error("Failed to fetch cart on homepage:", err);
    });
  }, []);

  // useFocusEffect(
  //   useCallback(() => {
  //     if (!hasFetchedRef.current) {
  //       hasFetchedRef.current = true;
  //       fetchCart().catch((error) => {
  //         Alert.alert("Error", "Failed to fetch cart.");
  //         console.error("Cart fetch error:", error);
  //       });
  //     }
  //   }, [])
  // );

  // useEffect(() => {
  //   fetchCart().catch((error) => {
  //     Alert.alert("Error", "Failed to fetch cart. Please try again.");
  //     console.error("Fetch cart error:", error);
  //   });
  // }, []);

  const handleNavigate = (screen: string) => {
    const routes = {
      home: "/(tabs)",
      categories: "/(tabs)/browse",
      cart: "/(tabs)/cart",
      profile: "/(tabs)/profile",
    };
    router.push((routes[screen as keyof typeof routes] || "/(tabs)") as any);
  };

  const handleCartAction = async (
    action: () => Promise<void>,
    productId: string,
    errorMessage: string
  ) => {
    setItemLoading((prev) => ({ ...prev, [productId]: true }));
    try {
      await action();
      // await fetchCart();
    } catch (error) {
      Alert.alert("Error", errorMessage);
      console.error(`${errorMessage}:`, error);
    } finally {
      setItemLoading((prev) => ({ ...prev, [productId]: false }));
    }
  };

  const renderCartItem = ({ item }: { item: CartItem }) => {
    const isItemLoading = itemLoading[item.product._id] || false;

    const price = item.product?.price != null ? item.product.price.toFixed(2) : "N/A";

    return (
      <View
        className={clsx(
          "flex-row rounded-xl p-3 mb-3",
          isDark ? "bg-dark-card" : "bg-light-card",
          isItemLoading && "opacity-50"
        )}
      >
        <Image
          source={{ uri: item.product?.images?.[0]?.url || "https://via.placeholder.com/80" }}
          className="w-20 h-20 rounded-lg"
        />

        <View className="flex-1 ml-3 justify-between">
          <Text
            className={clsx(
              "text-base font-semibold mb-1",
              isDark ? "text-dark-text" : "text-light-text"
            )}
            numberOfLines={1}
          >
            {item.product?.name || "Unknown Product"}
          </Text>

          <Text
            className={clsx(
              "text-base font-bold mb-2",
              isDark ? "text-dark-text" : "text-light-text"
            )}
          >
            Rs. {price}
          </Text>

          <View className="flex-row items-center">
            <TouchableOpacity
              className={clsx(
                "w-7 h-7 rounded-full items-center justify-center mr-2",
                isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground",
                isItemLoading && "opacity-50"
              )}
              onPress={() =>
                handleCartAction(
                  () => updateQuantity(item.product._id, item.quantity - 1),
                  item.product._id,
                  "Failed to update quantity. Please try again."
                )
              }
              disabled={isItemLoading || item.quantity <= 1}
            >

              <Minus
                size={16}
                color={isDark ? Colors.dark.text : Colors.light.text}
              />
            </TouchableOpacity>

            <Text
              className={clsx(
                "text-base font-semibold mx-2",
                isDark ? "text-dark-text" : "text-light-text"
              )}
            >
              {item.quantity}
            </Text>

            <TouchableOpacity
              className={clsx(
                "w-7 h-7 rounded-full items-center justify-center",
                isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground",
                isItemLoading && "opacity-50"
              )}
              onPress={() =>
                handleCartAction(
                  () => updateQuantity(item.product._id, item.quantity + 1),
                  item.product._id,
                  "Failed to update quantity. Please try again."
                )
              }
              disabled={isItemLoading}
            >

              <Plus
                size={16}
                color={isDark ? Colors.dark.text : Colors.light.text}
              />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          className={clsx("p-2 self-start", isItemLoading && "opacity-50")}
          onPress={() =>
            handleCartAction(
              () => removeFromCart(item.product._id),
              item.product._id,
              "Failed to remove item. Please try again."
            )
          }
          disabled={isItemLoading}
        >

          <Trash2 size={20} color={Colors.common.error} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View
      className={clsx(
        "flex-1",
        isDark ? "bg-dark-background" : "bg-light-background"
      )}
    >
      <Header
        onMenuPress={() => setSidebarVisible(true)}
        onCartPress={() => { }}
      />

      <Sidebar
        isVisible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        onNavigate={handleNavigate}
      />

      <View className="flex-1">
        <Text
          className={clsx(
            "text-2xl font-bold mx-4 mt-4 mb-4",
            isDark ? "text-dark-text" : "text-light-text"
          )}
        >
          Shopping Cart
        </Text>

        {loading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator
              size="large"
              color={isDark ? Colors.dark.text : Colors.light.text}
            />
            <Text
              className={clsx(
                "text-lg font-semibold mt-4",
                isDark ? "text-dark-text" : "text-light-text"
              )}
            >
              Loading cart...
            </Text>
          </View>
        ) : Array.isArray(items) && items.length > 0 ? (
          <View className="flex-1">
            <ScrollView
              className="flex-1"
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingBottom: insets.bottom + 300,
              }}
            >
              {items.map((item, index) => (
                <Animated.View
                  key={item.product?._id || index} // Fallback key if _id is missing
                  entering={FadeIn.delay(index * 50)}
                  exiting={FadeOut}
                  className="mb-3"
                >
                  {renderCartItem({ item })}
                </Animated.View>
              ))}
            </ScrollView>

            <Animated.View
              className="absolute bottom-0 left-0 right-0 pt-8 bg-gradient-to-t from-white/100 to-white/0 dark:from-dark-background/100 dark:to-dark-background/0"
              entering={FadeIn.delay(100)}
              style={{
                paddingBottom: insets.bottom + 16,
                marginBottom: Platform.OS === "ios" ? 45 : 80,
              }}
            >
              <View
                className={clsx(
                  "px-4 pt-6 pb-8 rounded-t-3xl",
                  isDark ? "bg-dark-card" : "bg-light-card"
                )}
                style={{
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.15,
                  shadowRadius: 4,
                  elevation: 4,
                }}
              >
                <View className="flex-row justify-between mb-3">
                  <Text
                    className={clsx(
                      "text-sm",
                      isDark
                        ? "text-dark-secondary-text"
                        : "text-light-secondary-text"
                    )}
                  >
                    Subtotal
                  </Text>
                  <Text
                    className={clsx(
                      "text-sm font-semibold",
                      isDark ? "text-dark-text" : "text-light-text"
                    )}
                  >
                    Rs. {subtotal.toFixed(2)}
                  </Text>
                </View>

                <View className="flex-row justify-between mb-3">
                  <Text
                    className={clsx(
                      "text-sm",
                      isDark
                        ? "text-dark-secondary-text"
                        : "text-light-secondary-text"
                    )}
                  >
                    Tax (5%)
                  </Text>
                  <Text
                    className={clsx(
                      "text-sm font-semibold",
                      isDark ? "text-dark-text" : "text-light-text"
                    )}
                  >
                    Rs. {taxAmount.toFixed(2)}
                  </Text>
                </View>

                <View className="flex-row justify-between mb-3">
                  <Text
                    className={clsx(
                      "text-sm",
                      isDark
                        ? "text-dark-secondary-text"
                        : "text-light-secondary-text"
                    )}
                  >
                    Shipping
                  </Text>
                  <Text
                    className={clsx(
                      "text-sm font-semibold",
                      isDark ? "text-dark-text" : "text-light-text"
                    )}
                  >
                    Rs. {shippingCost.toFixed(2)}
                  </Text>
                </View>

                <View
                  className={clsx(
                    "border-t my-4",
                    isDark ? "border-dark-border" : "border-light-border"
                  )}
                />

                <View className="flex-row justify-between mb-6">
                  <Text
                    className={clsx(
                      "text-lg font-bold",
                      isDark ? "text-dark-text" : "text-light-text"
                    )}
                  >
                    Total
                  </Text>
                  <Text
                    className={clsx(
                      "text-lg font-bold",
                      isDark ? "text-dark-text" : "text-light-text"
                    )}
                  >
                    Rs. {totalPrice.toFixed(2)}
                  </Text>
                </View>

                <Button
                  title="Proceed to Checkout"
                  onPress={() => {
                    router.push("/pages/checkout");
                  }}
                  className="w-full"
                  disabled={loading || Object.values(itemLoading).some((v) => v)}
                />
              </View>
            </Animated.View>
          </View>
        ) : (
          <View className="flex-1 justify-center items-center px-8">
            <Text
              className={clsx(
                "text-lg font-semibold text-center mb-6",
                isDark ? "text-dark-text" : "text-light-text"
              )}
            >
              Your cart is empty
            </Text>
            <Button
              title="Start Shopping"
              onPress={() => router.push("/(tabs)")}
              className="w-64"
              disabled={loading}
            />
          </View>
        )}
      </View>
    </View>
  );
}