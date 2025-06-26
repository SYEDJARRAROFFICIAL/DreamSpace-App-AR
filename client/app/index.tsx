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
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    const timer = setTimeout(async () => {
      const res = await checkAuth();
      // console.log("Auth check result:", res);
      
      const { token } = useAuthStore.getState();

      if (token) {
        router.replace("/(tabs)");
      } else {
        router.replace("/(auth)/login");
      }

      setIsLoading(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) return <SplashScreen />;
  return null;
}
