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
import { useTheme } from "@/context/ThemeContext";
import Colors from "@/constants/Colors";

const { width: screenWidth } = Dimensions.get("window");
const CARD_WIDTH = screenWidth * 0.48;
const CARD_HEIGHT = 120;
const SHIMMER_WIDTH = screenWidth * 0.2;

const CategoryCardSkeleton = () => {
    const { isDark } = useTheme();
    const shimmerValue = useSharedValue(-1);
    const [shimmerKey, setShimmerKey] = useState(0);

    // Use optimized color references
    const themeColors = isDark ? Colors.dark : Colors.light;
    const skeletonBase = themeColors.skeleton;
    const skeletonHighlight = themeColors.skeletonHighlight;

    useAnimatedReaction(
        () => shimmerValue.value,
        (current) => {
            if (current >= 1) {
                shimmerValue.value = -1;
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
                    [-1, 1],
                    [-SHIMMER_WIDTH * 2, CARD_WIDTH + SHIMMER_WIDTH]
                ),
            },
        ],
    }));

    return (
        <View
            className="w-[48%] h-[120px] rounded-xl mb-4 overflow-hidden relative"
            style={{
                height: CARD_HEIGHT,
                backgroundColor: skeletonBase,
            }}
        >
            {/* Shimmer Effect */}
            <Animated.View
                style={[
                    shimmerStyle,
                    {
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: SHIMMER_WIDTH,
                        height: "100%",
                        backgroundColor: skeletonHighlight,
                        opacity: 0.7,
                    }
                ]}
            />

            {/* Text Placeholder */}
            <View
                style={{
                    position: "absolute",
                    bottom: 12,
                    left: 12,
                    width: "40%",
                    height: 16,
                    borderRadius: 4,
                    backgroundColor: skeletonHighlight,
                    opacity: 0.5,
                }}
            />
        </View>
    );
};

export default CategoryCardSkeleton;