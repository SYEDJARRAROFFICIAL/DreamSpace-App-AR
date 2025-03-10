import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  Platform,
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

export default function CartScreen(): React.ReactNode {
  const { isDark } = useTheme();
  const { items, removeFromCart, updateQuantity, totalPrice } = useCart();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const insets = useSafeAreaInsets(); // Get safe area insets

  const handleNavigate = (screen: string) => {
    const routes = {
      home: "/(tabs)",
      categories: "/(tabs)/categories",
      cart: "/(tabs)/cart",
      profile: "/(tabs)/profile",
    };
    router.push((routes[screen as keyof typeof routes] || "/(tabs)") as any);
  };

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View
      className={clsx(
        "flex-row rounded-xl p-3 mb-3",
        isDark ? "bg-dark-card" : "bg-light-card"
      )}
    >
      <Image
        source={{ uri: item.product.image }}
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
          {item.product.name}
        </Text>

        <Text
          className={clsx(
            "text-base font-bold mb-2",
            isDark ? "text-dark-text" : "text-light-text"
          )}
        >
          ${item.product.price.toFixed(2)}
        </Text>

        <View className="flex-row items-center">
          <TouchableOpacity
            className={clsx(
              "w-7 h-7 rounded-full items-center justify-center mr-2",
              isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground"
            )}
            onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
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
              isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground"
            )}
            onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
          >
            <Plus
              size={16}
              color={isDark ? Colors.dark.text : Colors.light.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        className="p-2 self-start"
        onPress={() => removeFromCart(item.product.id)}
      >
        <Trash2 size={20} color={Colors.common.error} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View
      className={clsx(
        "flex-1",
        isDark ? "bg-dark-background" : "bg-light-background"
      )}
    >
      <Header
        onMenuPress={() => setSidebarVisible(true)}
        onCartPress={() => {}}
      />

      <Sidebar
        isVisible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        onNavigate={handleNavigate}
      />

      <View className="flex-1 ">
        <Text
          className={clsx(
            "text-2xl font-bold mx-4 mt-4 mb-4",
            isDark ? "text-dark-text" : "text-light-text"
          )}
        >
          Shopping Cart
        </Text>

        {items.length > 0 ? (
          <View className="flex-1">
            <ScrollView
              className="flex-1"
              contentContainerStyle={{
                paddingBottom: 160,
                paddingHorizontal: 16,
              }} // Space for sticky footer
            >
              {items.map((item, index) => (
                <Animated.View
                  key={item.product.id}
                  entering={FadeIn.delay(index * 50)}
                  exiting={FadeOut}
                  className="mb-3"
                >
                  {renderCartItem({ item })}
                </Animated.View>
              ))}
            </ScrollView>

            {/* Sticky Footer with safe area insets */}
            <Animated.View
              className="absolute bottom-0 left-0 right-0 pt-8 bg-gradient-to-t from-white/100 to-white/0 dark:from-dark-background/100 dark:to-dark-background/0"
              entering={FadeIn.delay(100)}
              style={{
                paddingBottom: insets.bottom + 16,
                marginBottom: Platform.OS === "ios" ? 45 : 80,
              }} // Add extra padding based on safe area
            >
              <View
                className={clsx(
                  "px-4 pt-6 pb-8 rounded-t-3xl shadow-lg",
                  isDark ? "bg-dark-card" : "bg-light-card"
                )}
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
                    ${totalPrice.toFixed(2)}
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
                    $0.00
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
                    ${totalPrice.toFixed(2)}
                  </Text>
                </View>

                <Button
                  title="Proceed to Checkout"
                  onPress={() => {
                    router.push("/pages/checkout");
                  }}
                  className="w-full"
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
            />
          </View>
        )}
      </View>
    </View>
  );
}
