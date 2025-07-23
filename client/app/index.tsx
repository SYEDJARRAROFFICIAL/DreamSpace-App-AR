import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import SplashScreen from "./splash";
// import configureReanimatedLogger from "react-native-reanimated";

// configureReanimatedLogger({
//   // Remove 'level' property since ReanimatedLogLevel does not exist
//   strict: false,
// });

export default function Index() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);
  const { checkAuth, isAuthenticated, token, refreshAccessToken } = useAuthStore();

  useEffect(() => {
    if (hasNavigated) return; // Prevent multiple navigation attempts

    const initializeApp = async () => {
      try {
        // Check current auth state
        await checkAuth();
        const currentState = useAuthStore.getState();

        let destination: "/(tabs)" | "/(auth)/login" = "/(auth)/login";

        if (currentState.isAuthenticated && currentState.token) {
          // Try to refresh token to ensure it's still valid
          const refreshSuccess = await refreshAccessToken();
          if (refreshSuccess) {
            destination = "/(tabs)";
          } else {
            destination = "/(auth)/login";
          }
        }

        // Wait for splash animation to complete
        setTimeout(() => {
          if (!hasNavigated) {
            setHasNavigated(true);
            router.replace(destination);
            setIsReady(true);
          }
        }, 3000);

      } catch (error) {
        console.error("App initialization error:", error);
        // On error, redirect to login after splash
        setTimeout(() => {
          if (!hasNavigated) {
            setHasNavigated(true);
            router.replace("/(auth)/login");
            setIsReady(true);
          }
        }, 3000);
      }
    };

    initializeApp();
  }, [hasNavigated]);

  // Only show splash screen until navigation is complete
  if (!isReady) {
    return <SplashScreen />;
  }

  return null;
}
