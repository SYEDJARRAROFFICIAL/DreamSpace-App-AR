import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import SplashScreen from "./splash";
import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

export default function Index() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const token = useAuthStore((state) => state.token);
  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    const timer = setTimeout(async () => {
      await checkAuth();

      if (token) {
        router.replace("/(tabs)");
      } else {
        router.replace("/(auth)/login");
      }

      setIsLoading(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []); // empty dependency to run once

  if (isLoading) return <SplashScreen />;
  return null;
}
