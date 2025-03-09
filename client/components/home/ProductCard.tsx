import React, { useState } from "react";
import { View, Text, Image, TouchableOpacity, Dimensions } from "react-native";
import { Star, Heart } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { Product } from "../../types";
import Badge from "../ui/Badge";
import clsx from "clsx";
import { useCart } from "@/context/CartContext";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 32) / 2 - 8;

interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  className,
}) => {
  const { isDark } = useTheme();
  const { addToCart } = useCart();
  const [isInWishlist, setIsInWishlist] = useState(false);

  const handleAddToCart = () => addToCart(product);
  const toggleWishlist = () => setIsInWishlist(!isInWishlist);

  return (
    <TouchableOpacity
      className={clsx(
        "rounded-xl overflow-hidden m-1 border",
        "transition-transform duration-100 active:scale-95",
        isDark
          ? "bg-dark-card border-dark-border"
          : "bg-light-card border-light-border shadow-lg shadow-light-border/10",
        className
      )}
      onPress={() => onPress(product)}
      activeOpacity={0.9}
      style={{ width: CARD_WIDTH }}
    >
      {/* Image Container */}
      <View className="w-full aspect-square relative bg-light-secondary/10">
        <Image
          source={{ uri: product.image }}
          className="w-full h-full"
          resizeMode="cover"
        />
        {product.isNew && (
          <View className="absolute top-2 left-2 z-10">
            <Badge label="NEW" variant="primary" size="small" />
          </View>
        )}
      </View>

      {/* Content Container */}
      <View className="p-3">
        <Text
          className={clsx(
            "text-lg font-extrabold mb-2",
            isDark ? "text-dark-text" : "text-light-text"
          )}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {product.name}
        </Text>

        {/* Rating & Price Container */}
        <View className="flex-row justify-between items-center mb-3">
          <View className="flex-row items-center">
            <Star
              size={14}
              color={Colors.common.warning}
              fill={Colors.common.warning}
            />
            <Text
              className={clsx(
                "text-sm ml-1",
                isDark
                  ? "text-dark-secondary-text"
                  : "text-light-secondary-text"
              )}
            >
              {product.rating.toFixed(1)}
            </Text>
          </View>

          <View className="flex-row items-baseline">
            <Text
              className={clsx(
                "text-base mr-1",
                isDark ? "text-dark-text/80" : "text-light-text/80"
              )}
            >
              Rs.
            </Text>
            <Text
              className={clsx(
                "text-lg font-black",
                isDark ? "text-dark-text" : "text-light-text"
              )}
            >
              {product.price.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="flex-row gap-2">
          <TouchableOpacity
            className="flex-1 py-2 rounded-lg bg-primary active:bg-primary-dark"
            onPress={handleAddToCart}
          >
            <Text className="text-white text-center font-semibold">
              Add to Cart
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={clsx(
              "w-10 items-center justify-center rounded-lg",
              isDark ? "bg-dark-border" : "bg-light-border",
              isInWishlist && "bg-danger/10"
            )}
            onPress={toggleWishlist}
          >
            <Heart
              size={20}
              color={
                isInWishlist
                  ? Colors.common.error
                  : isDark
                  ? Colors.dark.secondaryText
                  : Colors.light.secondaryText
              }
              fill={isInWishlist ? Colors.common.error : "transparent"}
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};
