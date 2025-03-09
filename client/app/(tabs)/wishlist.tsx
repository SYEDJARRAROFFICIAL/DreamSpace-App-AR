import React from "react";
import { View, Text, FlatList, TouchableOpacity, Image } from "react-native";
import { router } from "expo-router";
import { Heart, ShoppingCart, Trash2 } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Header from "../../components/layout/Header";
import { useWishlist } from "../../context/WishlistContext";
import { useCart } from "../../context/CartContext";
import Button from "../../components/ui/Button";
import Animated, {
  FadeInDown,
  FadeOutUp,
  Layout,
} from "react-native-reanimated";

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

export default function WishlistScreen() {
  const { isDark } = useTheme();
  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleProductPress = (productId: string) => {
    router.push({
      pathname: "/product/[id]",
      params: { id: productId },
    });
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <AnimatedTouchableOpacity
      className={`flex-row rounded-xl mb-4 overflow-hidden ${
        isDark ? "bg-dark-card" : "bg-light-card"
      }`}
      onPress={() => handleProductPress(item.id)}
      entering={FadeInDown.delay(index * 100)}
      exiting={FadeOutUp}
      layout={Layout.springify()}
    >
      <Image source={{ uri: item.image }} className="w-30 h-30" />
      <View className="flex-1 p-3">
        <Text
          className={`text-base font-semibold mb-2 ${
            isDark ? "text-dark-text" : "text-light-text"
          }`}
          numberOfLines={2}
        >
          {item.name}
        </Text>
        <Text
          className={`text-lg font-bold mb-3 ${
            isDark ? "text-dark-text" : "text-light-text"
          }`}
        >
          ${item.price.toFixed(2)}
        </Text>
        <View className="flex-row gap-2">
          <TouchableOpacity
            className={`w-10 h-10 rounded-full items-center justify-center ${
              isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground"
            }`}
            onPress={() => addToCart(item, 1)}
          >
            <ShoppingCart size={20} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            className={`w-10 h-10 rounded-full items-center justify-center ${
              isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground"
            }`}
            onPress={() => removeFromWishlist(item.id)}
          >
            <Trash2 size={20} color={Colors.common.error} />
          </TouchableOpacity>
        </View>
      </View>
    </AnimatedTouchableOpacity>
  );

  return (
    <View
      className={`flex-1 ${
        isDark ? "bg-dark-background" : "bg-light-background"
      }`}
    >
      <Header
        onMenuPress={() => {}}
        onCartPress={() => router.push("/(tabs)/cart")}
      />

      <View className="flex-1 pt-4">
        <View className="flex-row justify-between px-4 mb-4">
          <Text
            className={`text-2xl font-bold ${
              isDark ? "text-dark-text" : "text-light-text"
            }`}
          >
            My Wishlist
          </Text>
          {wishlist.length > 0 && (
            <TouchableOpacity className="py-2 px-4" onPress={clearWishlist}>
              <Text className="text-error font-semibold">Clear All</Text>
            </TouchableOpacity>
          )}
        </View>

        {wishlist.length > 0 ? (
          <FlatList
            data={wishlist}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16 }}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View className="flex-1 items-center justify-center px-8">
            <Heart size={64} color={Colors.primary} />
            <Text
              className={`text-xl font-bold mt-6 mb-2 text-center ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Your wishlist is empty
            </Text>
            <Text
              className={`text-base text-center mb-8 ${
                isDark ? "text-dark-secondaryText" : "text-light-secondaryText"
              }`}
            >
              Save items you love to your wishlist
            </Text>
            <Button
              title="Start Shopping"
              onPress={() => router.push("/(tabs)")}
              className="w-full max-w-[200px]"
            />
          </View>
        )}
      </View>
    </View>
  );
}
