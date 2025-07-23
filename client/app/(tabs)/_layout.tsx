import React, { useEffect } from "react";
import { Tabs, useRouter } from "expo-router";
import { BottomTabBar } from "@/components/layout/BottomTabBar";
import { useAuthStore } from "@/store/authStore";
import { View } from "react-native";

export default function TabLayout() {
  const router = useRouter();
  const { isAuthenticated, token } = useAuthStore();

  useEffect(() => {
    // If user is not authenticated, redirect to login immediately
    if (!isAuthenticated || !token) {
      router.replace("/(auth)/login");
    }
  }, [isAuthenticated, token, router]);

  // Don't render tabs if not authenticated
  if (!isAuthenticated || !token) {
    return <View style={{ flex: 1 }} />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <BottomTabBar {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
        }}
      />
      <Tabs.Screen
        name="browse"
        options={{
          title: "Browse",
        }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{
          title: "Wishlist",
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: "Cart",
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Account",
        }}
      />
    </Tabs>
  );
}
