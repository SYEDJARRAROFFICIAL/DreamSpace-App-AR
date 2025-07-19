import React, { useEffect } from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../context/ThemeContext";
import Colors from "../constants/Colors";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  withRepeat,
  withDelay,
  Easing,
} from "react-native-reanimated";
import { useAuthStore } from "@/store/authStore";

export default function SplashScreen() {
  const { isDark } = useTheme();
  const logoScale = useSharedValue(0.8);
  const logoOpacity = useSharedValue(1);
  const logoRotate = useSharedValue(0);
  const textProgress = useSharedValue(0);
  const router = useRouter();
  const { checkAuth, refreshAccessToken } = useAuthStore();

  useEffect(() => {
    // Animations
    logoScale.value = withSequence(
      withTiming(1.2, { duration: 600, easing: Easing.out(Easing.exp) }),
      withRepeat(
        withTiming(1.1, {
          duration: 1000,
          easing: Easing.inOut(Easing.quad),
        }),
        -1,
        true
      )
    );

    logoRotate.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 500 }),
        withTiming(5, { duration: 500 })
      ),
      -1,
      true
    );

    textProgress.value = withDelay(
      400,
      withTiming(1, { duration: 1200, easing: Easing.out(Easing.exp) })
    );

    const prepareAndNavigate = async () => {
      await checkAuth();

      const { isAuthenticated } = useAuthStore.getState();

      let destination: "/(tabs)" | "/(auth)" = "/(auth)";

      if (isAuthenticated) {
        const wasRefreshSuccessful = await refreshAccessToken();
        if (wasRefreshSuccessful) {
          destination = "/(tabs)";
        } else {
          destination = "/(auth)";
        }
      } else {
        destination = "/(auth)";
      }

      router.replace(destination);
    };

    const timer = setTimeout(() => {
      prepareAndNavigate();
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: logoScale.value },
      { rotate: `${logoRotate.value}deg` },
    ],
    opacity: logoOpacity.value,
  }));

  const letterStyle = (index: number) =>
    useAnimatedStyle(() => ({
      opacity: textProgress.value * (index + 1),
      transform: [
        {
          translateY: (1 - textProgress.value) * 50 * (index % 2 ? 1 : -1),
        },
        {
          scale: 0.8 + textProgress.value * 0.2,
        },
      ],
    }));

  return (
    <View
      className={`flex-1 items-center justify-center ${isDark ? "bg-dark-background" : "bg-light-background"
        }`}
    >
      {/* Wrapped the animated logo inside Animated.View only */}
      <Animated.View
        className="items-center justify-center"
        style={logoStyle}
        entering={FadeIn.duration(800).springify()}
        exiting={FadeOut.duration(500)}
      >
        <View
          className="w-20 h-20 rounded-2xl bg-primary/20 backdrop-blur-lg items-center justify-center"
          style={{
            shadowColor: Colors.primary,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.5,
            shadowRadius: 16,
            elevation: 8,
          }}
        >
          <View
            className="w-16 h-16 rounded-xl bg-white/10 backdrop-blur-xl items-center justify-center border border-white/20"
            style={{
              shadowColor: Colors.primary,
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.6,
              shadowRadius: 12,
              elevation: 6,
            }}
          >
            {/* ✅ Clean: move animation wrapper outside Text */}
            <Animated.View
              className="w-12 h-12 rounded-xl bg-primary items-center justify-center"
              style={{
                shadowColor: Colors.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.8,
                shadowRadius: 8,
                elevation: 4,
              }}
            >
              <Text className="text-3xl font-extrabold text-white">D</Text>
            </Animated.View>
          </View>
        </View>
      </Animated.View>

      <View className="mt-5 flex-row">
        {"DreamSpace".split("").map((char, index) => (
          <Animated.View key={index} style={letterStyle(index)}>
            <Text
              className={`text-4xl font-bold ${index >= 5
                  ? "text-primary"
                  : isDark
                    ? "text-white"
                    : "text-black"
                }`}
            >
              {char}
            </Text>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}
