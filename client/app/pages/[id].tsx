import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing,
  Alert
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  ChevronLeft,
  Heart,
  Star,
  Minus,
  Plus,
  ShoppingCart,
  Share,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Button from "../../components/ui/Button";
import { useCart } from "../../context/CartContext";
import { useProductStore } from "@/store/productStore";

const { width } = Dimensions.get("window");

export default function ProductScreen() {
  const { isDark } = useTheme();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState<number>(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const { products } = useProductStore();

  const favoriteScale = new Animated.Value(1);
  const addToCartOpacity = new Animated.Value(1);

  const params = useLocalSearchParams();
  const productId = params.id as string;
  const product = products.find((p) => p._id === productId);

  if (!product) {
    return (
      <View className="flex-1 justify-center items-center p-4">
        <Text className="text-lg font-semibold mb-4">Product not found</Text>
        <Button
          title="Go Back"
          onPress={() => router.back()}
          className="w-48"
        />
      </View>
    );
  }

  const handleFavoritePress = () => {
    setIsFavorite(!isFavorite);
    Animated.sequence([
      Animated.timing(favoriteScale, {
        toValue: 1.2,
        duration: 100,
        easing: Easing.ease,
        useNativeDriver: true
      }),
      Animated.timing(favoriteScale, {
        toValue: 1,
        duration: 200,
        easing: Easing.ease,
        useNativeDriver: true
      })
    ]).start();
  };

  const handleAddToCart = async () => {
    if (!Number.isFinite(quantity) || quantity < 1) {
      Alert.alert("Error", "Please select a valid quantity.");
      setQuantity(1);
      return;
    }

    setIsAdding(true);

    // Animate button press
    Animated.sequence([
      Animated.timing(addToCartOpacity, {
        toValue: 0.7,
        duration: 100,
        useNativeDriver: true
      }),
      Animated.timing(addToCartOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true
      })
    ]).start();

    try {
      await addToCart(product, quantity);
      router.replace("/(tabs)/cart");
    } catch (error: any) {
      console.error("Failed to add to cart:", error);
      if (error.message === "Unauthorized: Please log in again") {
        router.push("/login");
      } else {
        Alert.alert("Error", error.message || "Failed to add to cart. Please try again.");
      }
    } finally {
      setIsAdding(false);
    }
  };

  const handleQuantityChange = (value: number) => {
    if (Number.isFinite(value) && value >= 1) {
      setQuantity(Math.floor(value));
    } else {
      setQuantity(1);
    }
  };

  const handleShare = () => {
    // Placeholder for share functionality
    Alert.alert("Share Product", `Share ${product.name} with friends!`);
  };

  return (
    <View className={`flex-1 ${isDark ? "bg-dark-background" : "bg-light-background"}`}>
      {/* Floating Header */}
      <View className="absolute top-12 left-4 right-4 z-10 flex-row justify-between">
        <TouchableOpacity
          className={`w-10 h-10 rounded-full items-center justify-center ${isDark ? "bg-dark-card/90" : "bg-light-card/90"
            }`}
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 4,
          }}
          onPress={() => router.back()}
        >
          <ChevronLeft
            size={24}
            color={isDark ? Colors.dark.text : Colors.light.text}
          />
        </TouchableOpacity>

        <View className="flex-row">
          <TouchableOpacity
            className={`w-10 h-10 rounded-full items-center justify-center mx-2 ${isDark ? "bg-dark-card/90" : "bg-light-card/90"
              }`}
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 4,
              elevation: 4,
            }}
            onPress={handleShare}
          >
            <Share
              size={20}
              color={isDark ? Colors.dark.text : Colors.light.text}
            />
          </TouchableOpacity>

          <TouchableOpacity
            className={`w-10 h-10 rounded-full items-center justify-center ${isDark ? "bg-dark-card/90" : "bg-light-card/90"
              }`}
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 4,
              elevation: 4,
            }}
            onPress={handleFavoritePress}
          >
            <Animated.View style={{ transform: [{ scale: favoriteScale }] }}>
              <Heart
                size={20}
                color={
                  isFavorite
                    ? Colors.common.error
                    : isDark
                      ? Colors.dark.text
                      : Colors.light.text
                }
                fill={isFavorite ? Colors.common.error : "none"}
              />
            </Animated.View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Product Image with Parallax Effect */}
        <View className="overflow-hidden rounded-b-3xl"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          <Image
            source={{ uri: product.images[0].url }}
            className="w-full h-96"
            resizeMode="cover"
          />
        </View>

        {/* Product Info Card */}
        <View
          className={`-mt-8 p-6 rounded-t-3xl ${isDark ? "bg-dark-card" : "bg-light-card"
            }`}
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 4,
          }}
        >
          <View className="flex-row justify-between items-start mb-4">
            <Text
              className={`text-3xl font-bold flex-1 mr-4 ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              {product.name}
            </Text>

            <Text
              className={`text-2xl font-extrabold ${isDark ? "text-primary-dark" : "text-primary"
                }`}
            >
              ${product.price.toFixed(2)}
            </Text>
          </View>

          {/* Rating and Category */}
          <View className="flex-row justify-between items-center mb-6">
            <View className="flex-row items-center">
              <View className="flex-row bg-amber-500/10 px-2 py-1 rounded-full items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={16}
                    color={Colors.common.warning}
                    fill={
                      star <= Math.floor(product.ratings.average)
                        ? Colors.common.warning
                        : "none"
                    }
                    className="mr-0.5"
                  />
                ))}
                <Text
                  className={`text-xs ml-1 font-semibold ${isDark ? "text-amber-300" : "text-amber-700"
                    }`}
                >
                  {product.ratings.average.toFixed(1)}
                </Text>
              </View>
              <Text
                className={`text-sm ml-2 ${isDark
                  ? "text-dark-secondary-text"
                  : "text-light-secondary-text"
                  }`}
              >
                ({product.ratings.count} reviews)
              </Text>
            </View>

            {/* <View className={`px-3 py-1 rounded-full ${isDark ? "bg-dark-secondary" : "bg-light-secondary"
              }`}>
              <Text className={`text-xs font-medium ${isDark ? "text-dark-text" : "text-light-text"
                }`}>
                {product.categories}
              </Text>
            </View> */}
          </View>

          {/* Description */}
          <View className="mb-6">
            <Text
              className={`text-xl font-bold mb-3 ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Description
            </Text>
            <Text
              className={`text-base leading-6 ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                }`}
            >
              {product.description}
            </Text>
          </View>

          {/* Divider */}
          <View className={`h-px my-5 ${isDark ? "bg-dark-border" : "bg-light-border"}`} />

          {/* Quantity Controls */}
          <View className="mb-6">
            <Text
              className={`text-lg font-semibold mb-3 ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Quantity
            </Text>
            <View className="flex-row items-center justify-between bg-transparent">
              <View className={`flex-row items-center rounded-xl overflow-hidden ${isDark ? "bg-dark-secondary" : "bg-light-secondary"
                }`}>
                <TouchableOpacity
                  className={`w-12 h-12 items-center justify-center ${isDark ? "bg-dark-card" : "bg-light-card"
                    }`}
                  onPress={() => handleQuantityChange(quantity - 1)}
                  disabled={quantity <= 1 || isAdding}
                >
                  <Minus
                    size={20}
                    color={isDark ? Colors.dark.text : Colors.light.text}
                  />
                </TouchableOpacity>

                <Text
                  className={`text-lg font-bold w-12 text-center ${isDark ? "text-dark-text" : "text-light-text"
                    }`}
                >
                  {quantity}
                </Text>

                <TouchableOpacity
                  className={`w-12 h-12 items-center justify-center ${isDark ? "bg-dark-card" : "bg-light-card"
                    }`}
                  onPress={() => handleQuantityChange(quantity + 1)}
                  disabled={isAdding}
                >
                  <Plus
                    size={20}
                    color={isDark ? Colors.dark.text : Colors.light.text}
                  />
                </TouchableOpacity>
              </View>

              <Text
                className={`text-xl font-bold ${isDark ? "text-dark-text" : "text-light-text"
                  }`}
              >
                ${(product.price * quantity).toFixed(2)}
              </Text>
            </View>
          </View>

          {/* Additional Info */}
          <View className="mb-6">
            <Text
              className={`text-lg font-bold mb-3 ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Product Details
            </Text>
            <View className="space-y-2">
              <View className="flex-row">
                <Text
                  className={`w-28 font-medium ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                    }`}
                >
                  Brand:
                </Text>
                <Text
                  className={`flex-1 ${isDark ? "text-dark-text" : "text-light-text"
                    }`}
                >
                  {product.brand || "Unknown"}
                </Text>
              </View>
              <View className="flex-row">
                <Text
                  className={`w-28 font-medium ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                    }`}
                >
                  Availability:
                </Text>
                <Text
                  className={`flex-1 font-medium ${product.stock > 0
                    ? (isDark ? "text-emerald-400" : "text-emerald-600")
                    : (isDark ? "text-rose-400" : "text-rose-600")
                    }`}
                >
                  {product.stock > 0 ? `In Stock (${product.stock} units)` : "Out of Stock"}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Footer */}
      <Animated.View
        style={{
          opacity: addToCartOpacity,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 4,
          elevation: 4,
        }}
        className={`flex-row justify-between items-center p-5 border-t ${isDark
          ? "bg-dark-card border-dark-border"
          : "bg-light-card border-light-border"
          }`}
      >
        <View>
          <Text
            className={`text-xs ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
              }`}
          >
            Total
          </Text>
          <Text
            className={`text-2xl font-extrabold ${isDark ? "text-primary-dark" : "text-primary"
              }`}
          >
            ${(product.price * quantity).toFixed(2)}
          </Text>
        </View>

        <Button
          title={isAdding ? "Adding..." : "Add to Cart"}
          onPress={handleAddToCart}
          className="flex-row items-center px-6 py-4 rounded-xl"
          disabled={isAdding}
          icon={
            <ShoppingCart
              size={20}
              color={Colors.common.white}
              className="mr-2"
            />
          }
        />
      </Animated.View>
    </View>
  );
}