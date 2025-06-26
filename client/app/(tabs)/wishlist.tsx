import React, { useState } from "react";
import { View, Text, FlatList, Image, Pressable } from "react-native";
import { router } from "expo-router";
import { Heart, ShoppingCart, Trash2 } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import Button from "../../components/ui/Button";
import { useWishlist } from "../../context/WishlistContext";
import { useCart } from "../../context/CartContext";
import clsx from "clsx";

export default function WishlistScreen() {
  const { isDark } = useTheme();
  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
  const { items, addToCart } = useCart();
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const handleNavigate = (screen: string) => {
    const routes = {
      home: "/(tabs)",
      categories: "/(tabs)/categories",
      cart: "/(tabs)/cart",
      profile: "/(tabs)/profile",
    };
    router.push((routes[screen as keyof typeof routes] || "/(tabs)") as any);
  };

  const handleProductPress = (productId: string) => {
    router.push({
      pathname: "/pages/[id]",
      params: { id: productId },
    });
  };

  const renderWishlistItem = ({ item }: { item: any }) => {
    // Check if this product is in the cart by matching product _id
    const inCart = items.some((cartItem) => cartItem.product._id === item._id);

    return (
      <View
        className={clsx(
          "flex-row rounded-xl p-3 mb-3",
          isDark ? "bg-dark-card" : "bg-light-card"
        )}
      >
        <Image
          source={{
            uri: item.images?.[0]?.url || "https://via.placeholder.com/300x300",
          }}
          className="w-20 h-20 rounded-lg"
          resizeMode="cover"
        />

        <View className="flex-1 ml-3 justify-between">
          <Pressable onPress={() => handleProductPress(item._id)}>
            <Text
              className={clsx(
                "text-base font-semibold mb-1",
                isDark ? "text-dark-text" : "text-light-text"
              )}
              numberOfLines={1}
            >
              {item.name}
            </Text>
          </Pressable>

          <Text
            className={clsx(
              "text-base font-bold mb-2",
              isDark ? "text-dark-text" : "text-light-text"
            )}
          >
            ${item.price.toFixed(2)}
          </Text>

          <View className="flex-row items-center">
            {inCart ? (
              // Show non-clickable "Added to Cart" button if item is in cart
              <View
                className={clsx(
                  "flex-row items-center rounded-full px-3 py-2 mr-2",
                  isDark
                    ? "bg-dark-inputBackground"
                    : "bg-light-inputBackground"
                )}
              >
                <ShoppingCart size={16} color={Colors.primary} />
                <Text className="ml-1 text-xs font-semibold text-primary">
                  Added to Cart
                </Text>
              </View>
            ) : (
              // Show clickable "Add to Cart" button if item is not in cart
              <Pressable
                onPress={() => addToCart(item, 1)}
                disabled={inCart} // Explicitly disable if in cart
                className={clsx(
                  "flex-row items-center rounded-full px-3 py-2 mr-2",
                  isDark
                    ? "bg-dark-inputBackground"
                    : "bg-light-inputBackground",
                  inCart && "opacity-50" // Visual feedback for disabled state
                )}
                style={({ pressed }) => pressed && !inCart && { opacity: 0.75 }}
              >
                <ShoppingCart
                  size={16}
                  color={isDark ? Colors.dark.text : Colors.light.text}
                />
                <Text
                  className={clsx(
                    "ml-1 text-xs font-semibold",
                    isDark ? "text-dark-text" : "text-light-text"
                  )}
                >
                  Add to Cart
                </Text>
              </Pressable>
            )}

            <Pressable
              onPress={() => removeFromWishlist(item._id)}
              className={clsx(
                "w-10 h-10 rounded-full items-center justify-center",
                isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground"
              )}
              style={({ pressed }) => pressed && { opacity: 0.75 }}
            >
              <Trash2 size={16} color={Colors.common.error} />
            </Pressable>
          </View>
        </View>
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
        onCartPress={() => router.push("/(tabs)/cart")}
      />

      <Sidebar
        isVisible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        onNavigate={handleNavigate}
      />

      <View className="flex-1">
        <View className="flex-row justify-between items-center mx-4 mt-4 mb-4">
          <Text
            className={clsx(
              "text-2xl font-bold",
              isDark ? "text-dark-text" : "text-light-text"
            )}
          >
            My Wishlist
          </Text>

          {wishlist.length > 0 && (
            <Pressable
              onPress={clearWishlist}
              className={clsx(
                "py-2 px-4 rounded-full",
                isDark ? "bg-dark-danger" : "bg-light-danger"
              )}
              style={({ pressed }) => pressed && { opacity: 0.85 }}
            >
              <Text className="text-white font-semibold">Clear All</Text>
            </Pressable>
          )}
        </View>

        {wishlist.length > 0 ? (
          <FlatList
            data={wishlist}
            renderItem={renderWishlistItem}
            keyExtractor={(item) => item._id}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View className="flex-1 justify-center items-center px-8">
            <Heart size={64} color={Colors.primary} />
            <Text
              className={clsx(
                "text-lg font-semibold text-center mb-6",
                isDark ? "text-dark-text" : "text-light-text"
              )}
            >
              Your wishlist is empty
            </Text>
            <Text
              className={clsx(
                "text-base text-center mb-8",
                isDark
                  ? "text-dark-secondary-text"
                  : "text-light-secondary-text"
              )}
            >
              Save items you love to your wishlist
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