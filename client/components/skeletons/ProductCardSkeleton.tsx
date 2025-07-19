// components/home/ProductCardSkeleton.tsx
import React from "react";
import { View, Dimensions } from "react-native";
import { useTheme } from "@/context/ThemeContext";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 32) / 2 - 8;

const ProductCardSkeleton = () => {
  const { isDark } = useTheme();
  const shimmer = useSharedValue(-CARD_WIDTH);

  React.useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(CARD_WIDTH, {
        duration: 1000,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmer.value }],
  }));

  return (
    <View
      className={`
        rounded-xl overflow-hidden m-1 border
        ${isDark ? "bg-dark-card border-dark-border" : "bg-light-card border-light-border shadow-lg"}
      `}
      style={{ width: CARD_WIDTH }}
    >
      {/* Shimmer container */}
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
};

export default ProductCardSkeleton;