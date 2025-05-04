import React, {useState} from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import {router, useLocalSearchParams} from "expo-router";
import {
  ChevronLeft,
  Heart,
  Star,
  Minus,
  Plus,
  ShoppingCart,
} from "lucide-react-native";
import {useTheme} from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Button from "../../components/ui/Button";

import {useCart} from "../../context/CartContext";
import {useProductStore} from "@/store/productStore";

const {width} = Dimensions.get("window");

export default function ProductScreen() {
  const {isDark} = useTheme();
  const {addToCart} = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const {products} = useProductStore();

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

  const handleAddToCart = () => {
    addToCart(product, quantity);
    router.replace("/(tabs)/cart");
  };

  const handleQuantityChange = (value: number) => {
    if (value >= 1) setQuantity(value);
  };

  return (
    <View
      className={`flex-1 ${
        isDark ? "bg-dark-background" : "bg-light-background"
      }`}
    >
      {/* Header */}
      <View className="absolute top-12 left-4 right-4 z-10 flex-row justify-between">
        <TouchableOpacity
          className={`w-10 h-10 rounded-full items-center justify-center ${
            isDark ? "bg-dark-card" : "bg-light-card"
          }`}
          onPress={() => router.back()}
        >
          <ChevronLeft
            size={24}
            color={isDark ? Colors.dark.text : Colors.light.text}
          />
        </TouchableOpacity>

        <TouchableOpacity
          className={`w-10 h-10 rounded-full items-center justify-center ${
            isDark ? "bg-dark-card" : "bg-light-card"
          }`}
          onPress={() => setIsFavorite(!isFavorite)}
        >
          <Heart
            size={24}
            color={
              isFavorite
                ? Colors.common.error
                : isDark
                ? Colors.dark.text
                : Colors.light.text
            }
            fill={isFavorite ? Colors.common.error : "none"}
          />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Product Image */}
        <Image
          source={{uri: product.images[0].url}}
          className="w-full h-96"
          resizeMode="cover"
        />

        {/* Product Info */}
        <View className="p-4">
          <Text
            className={`text-2xl font-bold mb-2 ${
              isDark ? "text-dark-text" : "text-light-text"
            }`}
          >
            {product.name}
          </Text>

          {/* Rating */}
          <View className="flex-row items-center mb-3">
            <View className="flex-row">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={18}
                  color={Colors.common.warning}
                  fill={
                    star <= Math.floor(product.ratings.average)
                      ? Colors.common.warning
                      : "none"
                  }
                  className="mr-1"
                />
              ))}
            </View>
            <Text
              className={`text-sm ml-1 ${
                isDark
                  ? "text-dark-secondary-text"
                  : "text-light-secondary-text"
              }`}
            >
              ({product.ratings.count} reviews)
            </Text>
          </View>

          <Text
            className={`text-2xl font-bold mb-4 ${
              isDark ? "text-dark-text" : "text-light-text"
            }`}
          >
            ${product.price.toFixed(2)}
          </Text>

          {/* Divider */}
          <View className="h-px bg-black/10 my-4" />

          {/* Description */}
          <Text
            className={`text-lg font-bold mb-2 ${
              isDark ? "text-dark-text" : "text-light-text"
            }`}
          >
            Description
          </Text>
          <Text
            className={`text-base leading-6 ${
              isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
            }`}
          >
            {product.description}
          </Text>

          <View className="h-px bg-black/10 my-4" />

          {/* Quantity Controls */}
          <View className="flex-row justify-between items-center">
            <Text
              className={`text-base font-semibold ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Quantity
            </Text>
            <View className="flex-row items-center">
              <TouchableOpacity
                className={`w-9 h-9 rounded-full items-center justify-center ${
                  isDark ? "bg-dark-card" : "bg-light-card"
                }`}
                onPress={() => handleQuantityChange(quantity - 1)}
              >
                <Minus
                  size={20}
                  color={isDark ? Colors.dark.text : Colors.light.text}
                />
              </TouchableOpacity>
              <Text
                className={`text-lg font-semibold mx-4 ${
                  isDark ? "text-dark-text" : "text-light-text"
                }`}
              >
                {quantity}
              </Text>
              <TouchableOpacity
                className={`w-9 h-9 rounded-full items-center justify-center ${
                  isDark ? "bg-dark-card" : "bg-light-card"
                }`}
                onPress={() => handleQuantityChange(quantity + 1)}
              >
                <Plus
                  size={20}
                  color={isDark ? Colors.dark.text : Colors.light.text}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View
        className={`flex-row justify-between items-center p-4 border-t border-black/10 ${
          isDark ? "bg-dark-card" : "bg-light-card"
        }`}
      >
        <Text
          className={`text-xl font-bold ${
            isDark ? "text-dark-text" : "text-light-text"
          }`}
        >
          ${(product.price * quantity).toFixed(2)}
        </Text>
        <Button
          title="Add to Cart"
          onPress={handleAddToCart}
          className="flex-row items-center px-6"
          icon={
            <ShoppingCart
              size={20}
              color={Colors.common.white}
              className="mr-2"
            />
          }
        />
      </View>
    </View>
  );
}
