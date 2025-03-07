import React from "react";
import { View, Text, Image, TouchableOpacity, Dimensions } from "react-native";
import { Star } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { Product } from "../../types";
import Badge from "../ui/Badge";
import clsx from "clsx";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 32) / 2 - 8; // Full width with spacing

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

  return (
    <TouchableOpacity
      className={clsx(
        "rounded-xl overflow-hidden m-1 shadow-sm",
        "transition-transform duration-100 active:scale-95",
        isDark
          ? "bg-dark-card border border-dark-border"
          : "bg-light-card border border-light-border shadow-light-card",
        className
      )}
      onPress={() => onPress(product)}
      activeOpacity={0.9}
      style={{ width: CARD_WIDTH }}
    >
      {/* Image Container */}
      <View className="w-full aspect-square relative">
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
      <View className="p-2.5">
        <Text
          className={clsx(
            "text-base font-bold mb-1",
            isDark ? "text-dark-text" : "text-light-text",
            "whitespace-nowrap overflow-visible"
          )}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {product.name}
        </Text>

        {/* Rating & Price Container */}
        <View className="flex-row justify-between items-center">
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
                "text-lg mr-1",
                isDark ? "text-dark-text/80" : "text-light-text/80"
              )}
            >
              Rs.
            </Text>
            <Text
              className={clsx(
                "text-lg font-extrabold",
                isDark ? "text-dark-text" : "text-light-text"
              )}
            >
              {product.price.toLocaleString(undefined, {
                maximumFractionDigits: 0,
              })}
            </Text>
          </View>
        </View>

        {/* Optional: Add to Cart Button */}
        <TouchableOpacity className="mt-2 py-1.5 rounded-lg bg-primary">
          <Text className="text-white text-center font-medium">
            Add to Cart
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};
