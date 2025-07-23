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
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="reset-password" />
      <Stack.Screen name="otp-verification" />
      <Stack.Screen name="reset-otp-verification" />
    </Stack>
  );
}
