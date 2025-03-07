import React from "react";
import { Stack } from "expo-router";
import { useTheme } from "@/context/ThemeContext";
import Colors from "@/constants/Colors";

export default function AuthLayout() {
  const { isDark } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: isDark
            ? Colors.dark.background
            : Colors.light.background,
        },
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
    </Stack>
  );
}
