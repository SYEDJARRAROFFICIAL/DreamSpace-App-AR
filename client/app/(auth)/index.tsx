// app/(auth)/index.tsx
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import SplashScreen from "./../splash";
import { useAuthStore } from "@/store/authStore";

export default function AuthGate() {
  const [splashDone, setSplashDone] = useState(false);
  const router = useRouter();
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    const timer = setTimeout(async () => {
      await checkAuth();
      const { token } = useAuthStore.getState();

      if (token) {
        setSplashDone(true);
        router.replace("/(tabs)");
      } else {
        setSplashDone(true);
        router.replace("/(auth)/login");
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return <View style={{ flex: 1 }}>{!splashDone && <SplashScreen />}</View>;
}
