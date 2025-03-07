import React, { useEffect } from "react";
import { View, Text } from "react-native";
import { router } from "expo-router";
import { useTheme } from "../context/ThemeContext";
import Animated, {
  FadeIn,
  FadeInUp,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";

export default function SplashScreen() {
  const { isDark } = useTheme();
  const logoScale = useSharedValue(1);
  const logoOpacity = useSharedValue(1);

  useEffect(() => {
    logoScale.value = withSequence(
      withTiming(1.15, { duration: 500, easing: Easing.out(Easing.exp) }),
      withTiming(1, { duration: 400, easing: Easing.inOut(Easing.quad) })
    );

    const timer = setTimeout(() => {
      logoOpacity.value = withTiming(0, {
        duration: 500,
        easing: Easing.out(Easing.quad),
      });
      router.replace("/(tabs)");
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  return (
    <View
      className={`flex-1 items-center justify-center ${
        isDark ? "bg-dark-background" : "bg-light-background"
      }`}
    >
      {/* Floating Glassmorphic Logo */}
      <Animated.View
        className="items-center justify-center"
        style={logoStyle}
        entering={FadeInUp.delay(200).duration(800).springify()}
        exiting={FadeOut.duration(500)}
      >
        {/* Outer Glow Effect */}
        <View className="w-32 h-32 rounded-3xl bg-primary/20 backdrop-blur-lg items-center justify-center shadow-2xl shadow-primary/50">
          {/* Glassmorphic Effect */}
          <View className="w-28 h-28 rounded-2xl bg-white/10 backdrop-blur-xl items-center justify-center border border-white/20 shadow-xl shadow-primary/60">
            {/* Inner Vibrant Layer */}
            <View className="w-20 h-20 rounded-xl bg-primary items-center justify-center shadow-lg shadow-primary/80">
              <Text className="text-5xl font-extrabold text-white">D</Text>
            </View>
          </View>
        </View>
      </Animated.View>

      {/* Elegant App Name Animation */}
      <Animated.View
        className="mt-5 flex-row"
        entering={FadeIn.delay(400).duration(1000)}
      >
        <Text
          className={`text-4xl font-bold tracking-wide ${
            isDark ? "text-white" : "text-black"
          }`}
        >
          Dream
        </Text>
        <Text className="text-4xl font-bold tracking-wide text-primary">
          Space
        </Text>
      </Animated.View>
    </View>
  );
}
