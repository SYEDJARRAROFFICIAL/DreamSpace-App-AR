import React from "react";
import {View, Text, Image, TouchableOpacity, Dimensions} from "react-native";
import {Star, Heart, Scale} from "lucide-react-native";
import {useTheme} from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import {Product} from "../../types";
import Badge from "../ui/Badge";
import clsx from "clsx";
import {useCart} from "@/context/CartContext";
import {useWishlist} from "@/context/WishlistContext";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";

const AnimatedHeart = Animated.createAnimatedComponent(Heart);

const {width} = Dimensions.get("window");
const CARD_WIDTH = (width - 32) / 2 - 8;

interface ProductCardProps {
  product?: Product; // Make product optional for skeleton state
  onPress?: (product: Product) => void; // Make optional
  className?: string;
  loading?: boolean; // Add loading prop
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  className,
  loading = false, // Default to false
}) => {
  const {isDark} = useTheme();
  const {addToCart} = useCart();
  const {toggleWishlist, isInWishlist} = useWishlist();
  const scale = useSharedValue(1);
  const heartScale = useSharedValue(1);
  
  // Shimmer animation for skeleton
  const shimmer = useSharedValue(-CARD_WIDTH);
  
  React.useEffect(() => {
    if (loading) {
      shimmer.value = withRepeat(
        withTiming(CARD_WIDTH, {
          duration: 1000,
          easing: Easing.linear,
        }),
        -1,
        false
      );
    }
  }, [loading]);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmer.value }],
  }));

  const handleAddToCart = () => {
    if (loading || !product) return;
    addToCart(product,1);
    scale.value = withSpring(0.95, {}, () => (scale.value = withSpring(1)));
  };

  const handleWishlist = async () => {
    if (loading || !product) return;
    try {
      await toggleWishlist(product);
      heartScale.value = withSpring(0.8, {}, () => (heartScale.value = withSpring(1)));
    } catch (error) {
      console.error("Failed to toggle wishlist:", error);
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{scale: heartScale.value}],
  }));

  // Skeleton Loading State
  if (loading) {
    return (
      <View
        className={clsx(
          "rounded-xl overflow-hidden m-1 border",
          isDark
            ? "bg-dark-card border-dark-border"
            : "bg-light-card border-light-border shadow-lg"
        )}
        style={{ width: CARD_WIDTH }}
      >
        {/* Shimmer overlay */}
        <View className="absolute top-0 left-0 w-full h-full overflow-hidden z-10">
          <Animated.View
            className="w-full h-full"
            style={[
              shimmerStyle,
              {
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.1)"
                  : "rgba(0,0,0,0.05)",
              },
            ]}
          />
        </View>

        {/* Image skeleton */}
        <View
          className={`w-full aspect-square ${
            isDark ? "bg-dark-border/50" : "bg-light-border/30"
          }`}
        />

        {/* Content skeleton */}
        <View className="p-3">
          {/* Title skeleton */}
          <View
            className={`h-6 rounded mb-3 ${
              isDark ? "bg-dark-border/50" : "bg-light-border/30"
            }`}
          />

          {/* Rating & price skeleton */}
          <View className="flex-row justify-between items-center mb-4">
            <View
              className={`w-10 h-4 rounded ${
                isDark ? "bg-dark-border/50" : "bg-light-border/30"
              }`}
            />
            <View
              className={`w-16 h-5 rounded ${
                isDark ? "bg-dark-border/50" : "bg-light-border/30"
              }`}
            />
          </View>

          {/* Button skeleton */}
          <View
            className={`w-full h-10 rounded-lg ${
              isDark ? "bg-dark-border/50" : "bg-light-border/30"
            }`}
          />
        </View>
      </View>
    );
  }

  // Actual Product Card
  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        className={clsx(
          "rounded-xl overflow-hidden m-1 border",
          "transition-transform duration-100 active:scale-95",
          isDark
            ? "bg-dark-card border-dark-border"
            : "bg-light-card border-light-border shadow-lg shadow-light-border/10"
        )}
        onPress={() => onPress?.(product!)}
        activeOpacity={0.9}
        style={{width: CARD_WIDTH}}
      >
        {/* Image Container */}
        <View className="w-full aspect-square relative bg-light-secondary/10">
          <Image
            source={{
              uri:
                product?.images?.[0]?.url ||
                "https://via.placeholder.com/300x300",
            }}
            className="w-full h-full"
            resizeMode="cover"
          />
          {product?.isRecent && (
            <View className="absolute top-2 left-2 z-10">
              <Badge label="NEW" variant="primary" size="small" />
            </View>
          )}
          <TouchableOpacity
            className="absolute top-2 right-2 z-20 p-1.5 rounded-full bg-black/30"
            onPress={handleWishlist}
          >
            <AnimatedHeart
              size={20}
              color={isInWishlist(product?._id ?? '') ? Colors.common.error : "white"}
              fill={isInWishlist(product?._id ?? '') ? Colors.common.error : "transparent"}
              style={heartStyle}
            />
          </TouchableOpacity>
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
            {product?.name}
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
                {product?.ratings?.average?.toFixed(1) || "0.0"}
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
                {(product?.price || 0).toLocaleString()}
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-2 mt-2">
            <TouchableOpacity
              className="flex-1 py-2 rounded-lg bg-primary active:bg-primary-dark"
              onPress={handleAddToCart}
              activeOpacity={0.8}
            >
              <Text className="text-white text-center font-semibold">
                Add to Cart
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};