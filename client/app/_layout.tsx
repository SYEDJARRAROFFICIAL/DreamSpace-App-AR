import { Stack } from "expo-router";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import "../global.css";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { ToastProvider } from "@/components/ui/Toast/ToastManager";
import { StripeProvider } from '@stripe/stripe-react-native';
import { OrderProvider } from "@/context/OrderContext";
declare global {
  interface Window {
    frameworkReady?: () => void;
  }
}

const AppLayout = () => {
  const { isDark } = useTheme();

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.frameworkReady?.();
    }
  }, []);

  return (
    <>
      <StripeProvider publishableKey="pk_test_51QVcy1B33eFrjZ70ulSNSqmlOPHezuB24sfA3tDuEq2KGZ7ECQ7YugGzykUMgsv1KSgY1eKVofIcSiwAqSqiQQIK00oaMhBdCz">


        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="pages/[id]"
            options={{ headerShown: false, presentation: "modal" }}
          />
          <Stack.Screen
            name="pages/new-arrivals"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="pages/popular" options={{ headerShown: false }} />
          <Stack.Screen name="pages/checkout" options={{ headerShown: false }} />
          <Stack.Screen name="pages/setting" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" options={{ headerShown: false }} />
          <Stack.Screen name="pages/all-categories" options={{ headerShown: false }} />
          <Stack.Screen name="pages/edit-profile" options={{ headerShown: false }} />
          <Stack.Screen name="pages/addresses" options={{ headerShown: false }} />
          <Stack.Screen name="pages/change-password" options={{ headerShown: false }} />
          <Stack.Screen name="pages/settings/contact" options={{ headerShown: false }} />
          <Stack.Screen name="pages/settings/about" options={{ headerShown: false }} />
          <Stack.Screen name="pages/settings/terms" options={{ headerShown: false }} />
          <Stack.Screen name="pages/settings/privacy" options={{ headerShown: false }} />
          <Stack.Screen name="pages/settings/privacySettings" options={{ headerShown: false }} />
          <Stack.Screen name="pages/helpSupport" options={{ headerShown: false }} />
          <Stack.Screen name="pages/sidebar/help" options={{ headerShown: false }} />
          <Stack.Screen name="pages/ar/ar-products" options={{ headerShown: false }} />
          <Stack.Screen name="artest" options={{ headerShown: false }} />

          {/* <Stack.Screen name="pages/settings/legal" options={{ headerShown: false }} /> */}
        </Stack>
        <StatusBar style={isDark ? "light" : "dark"} />
      </StripeProvider>
    </>
  );
};

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <CartProvider>
          <OrderProvider>
            <WishlistProvider>
              <ToastProvider>
                <ThemedSafeAreaView />
              </ToastProvider>
            </WishlistProvider>
          </OrderProvider>
        </CartProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function ThemedSafeAreaView() {
  const { isDark } = useTheme();

  return (
    <SafeAreaView
      className={`flex-1 ${isDark
        ? "bg-dark-background border-t-dark-border"
        : "bg-light-background border-t-light-border"
        }`}
    >
      <AppLayout />
    </SafeAreaView>
  );
}
