import React, { useEffect, useState } from "react";
import { View, Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  withTiming,
} from "react-native-reanimated";
import clsx from "clsx";
import { useTheme } from "@/context/ThemeContext";
import Colors from "@/constants/Colors";

const { width } = Dimensions.get("window");
const IMAGE_WIDTH = width * 0.75;
const IMAGE_HEIGHT = IMAGE_WIDTH * 0.6;

const CarouselSkeleton = () => {
  const { isDark } = useTheme();
  const shimmerValue = useSharedValue(0);
  const [shimmerKey, setShimmerKey] = useState(0);

  useAnimatedReaction(
    () => shimmerValue.value,
    (current) => {
      if (current >= 1) {
        shimmerValue.value = 0;
        runOnJS(setShimmerKey)((prev) => prev + 1);
      }
    }
  );

  useEffect(() => {
    shimmerValue.value = withTiming(1, { duration: 1000 });
  }, [shimmerKey]);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(
          shimmerValue.value,
          [0, 1],
          [-IMAGE_WIDTH, IMAGE_WIDTH]
        ),
      },
    ],
  }));

  return (
    <View
      className="w-full my-5 justify-center items-center"
      style={{ height: IMAGE_HEIGHT + 40 }}
    >
      {/* Main Skeleton Item */}
      <View
        className={clsx(
          "absolute overflow-hidden rounded-3xl",
          isDark ? "bg-dark-skeleton" : "bg-light-skeleton"
        )}
        style={{
          width: IMAGE_WIDTH,
          height: IMAGE_HEIGHT,
        }}
      >
        <Animated.View
          className="absolute top-0 left-0 w-20 h-full"
          style={[
            {
              backgroundColor: isDark
                ? Colors.dark.skeletonHighlight
                : Colors.light.skeletonHighlight
            },
            shimmerStyle
          ]}
        />
      </View>

      {/* Side Placeholders */}
      <View className="absolute flex-row w-full justify-between px-4">
        <View
          className={clsx(
            "rounded-2xl opacity-50",
            isDark ? "bg-dark-skeleton" : "bg-light-skeleton"
          )}
          style={{
            width: IMAGE_WIDTH * 0.3,
            height: IMAGE_HEIGHT * 0.85,
            transform: [
              { perspective: 1000 },
              { rotateY: "-30deg" },
              { scale: 0.85 },
            ],
          }}
        />
        <View
          className={clsx(
            "rounded-2xl opacity-50",
            isDark ? "bg-dark-skeleton" : "bg-light-skeleton"
          )}
          style={{
            width: IMAGE_WIDTH * 0.3,
            height: IMAGE_HEIGHT * 0.85,
            transform: [
              { perspective: 1000 },
              { rotateY: "30deg" },
              { scale: 0.85 },
            ],
          }}
        />
      </View>

      {/* Pagination Skeleton */}
      <View
        className={clsx(
          "absolute bottom-4 self-center p-2 rounded-full",
          isDark ? "bg-dark-card/40" : "bg-light-card/80"
        )}
        style={{
          shadowColor: isDark ? Colors.dark.text : Colors.light.text,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.15 : 0.1,
          shadowRadius: isDark ? 8 : 10,
          elevation: 4,
        }}
      >
        <View className="flex-row px-2">
          {[...Array(5)].map((_, i) => (
            <View
              key={i}
              className={clsx(
                "mx-1.5 h-2 w-2 rounded-full",
                isDark ? "bg-dark-skeleton" : "bg-light-skeleton"
              )}
            />
          ))}
        </View>
      </View>
    </View>
  );
};

export default CarouselSkeleton;