import { View, Text } from "react-native";
import React from "react";
import { useTheme } from "@/context/ThemeContext";
import Animated, { FadeIn } from "react-native-reanimated";
import Colors from "@/constants/Colors";

type OrDividerProps = {
  delay?: number;
};

export default function OrDivider({ delay = 0 }: OrDividerProps) {
  const { isDark } = useTheme();
  return (
    <Animated.View
      className="flex-row items-center my-6"
      entering={FadeIn.delay(delay).duration(500)}
    >
      {/* Left Line */}
      <View
        className="flex-1 h-[1]"
        style={{
          backgroundColor: isDark ? Colors.dark.border : Colors.light.border,
        }}
      />

      {/* OR Text */}
      <Text
        className="text-sm font-medium mx-4"
        style={{
          color: isDark
            ? Colors.dark.secondaryText
            : Colors.light.secondaryText,
        }}
      >
        OR
      </Text>

      {/* Right Line */}
      <View
        className="flex-1 h-[1]"
        style={{
          backgroundColor: isDark ? Colors.dark.border : Colors.light.border,
        }}
      />
    </Animated.View>
  );
}
