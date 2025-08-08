import React, { useRef } from "react";
import { View, Text, TouchableOpacity, Platform } from "react-native";
import { Menu, ShoppingCart, Sun, Moon } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { useCart } from "../../context/CartContext";
import Badge from "../ui/Badge";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  Easing,
  withRepeat,
} from "react-native-reanimated";
import { useState, useEffect } from "react";
import { getHeaderPadding, createPlatformShadow } from "@/utils/platformStyles";

interface HeaderProps {
  onMenuPress: () => void;
  onCartPress: () => void;
}

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

// Typewriter hook for animated text with phase exposure
function useTypewriterEffectWithPhase(texts: string[], options?: { typingSpeed?: number; pauseDelay?: number; eraseSpeed?: number; eraseDelay?: number; loop?: boolean }) {
  const {
    typingSpeed = 50,
    pauseDelay = 800,
    eraseSpeed = 25,
    eraseDelay = 400,
    loop = true,
  } = options || {};

  const [displayed, setDisplayed] = useState("");
  const [phase, setPhase] = useState<'typing' | 'pausing' | 'erasing'>('typing');
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Memoize texts array to prevent infinite re-renders
  const textsRef = useRef(texts);
  useEffect(() => {
    textsRef.current = texts;
  }, [texts]);

  useEffect(() => {
    const currentTexts = textsRef.current;

    const cleanup = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };

    if (phase === 'typing') {
      if (charIndex < currentTexts[textIndex]?.length) {
        timeoutRef.current = setTimeout(() => {
          setDisplayed((prev) => prev + currentTexts[textIndex][charIndex]);
          setCharIndex((i) => i + 1);
        }, typingSpeed);
      } else {
        setPhase('pausing');
      }
    } else if (phase === 'pausing') {
      timeoutRef.current = setTimeout(() => {
        setPhase('erasing');
      }, pauseDelay);
    } else if (phase === 'erasing') {
      if (charIndex > 0) {
        timeoutRef.current = setTimeout(() => {
          setDisplayed((prev) => prev.slice(0, -1));
          setCharIndex((i) => i - 1);
        }, eraseSpeed);
      } else {
        timeoutRef.current = setTimeout(() => {
          setPhase('typing');
          setTextIndex((i) => (i + 1) % currentTexts.length);
        }, eraseDelay);
      }
    }

    return cleanup;
  }, [phase, charIndex, textIndex, typingSpeed, pauseDelay, eraseSpeed, eraseDelay]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return { displayed, phase };
}

export const Header: React.FC<HeaderProps> = React.memo(({ onMenuPress, onCartPress }) => {
  const { theme, toggleTheme, isDark } = useTheme();
  const { totalItems } = useCart();
  const logoScale = useSharedValue(1);
  const menuScale = useSharedValue(1);
  const cartScale = useSharedValue(1);
  const themeScale = useSharedValue(1);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  const menuStyle = useAnimatedStyle(() => ({
    transform: [{ scale: menuScale.value }],
  }));

  const cartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cartScale.value }],
  }));

  const themeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: themeScale.value }],
  }));

  const handleLogoPress = () => {
    logoScale.value = withSequence(
      withSpring(1.1, { damping: 12, stiffness: 300 }),
      withSpring(1, { damping: 12, stiffness: 300 })
    );
  };

  const handleMenuPress = () => {
    menuScale.value = withSequence(
      withSpring(0.85, { damping: 15, stiffness: 400 }),
      withSpring(1, { damping: 15, stiffness: 400 })
    );
    onMenuPress();
  };

  const handleCartPress = () => {
    cartScale.value = withSequence(
      withSpring(0.85, { damping: 15, stiffness: 400 }),
      withSpring(1, { damping: 15, stiffness: 400 })
    );
    onCartPress();
  };

  const handleThemePress = () => {
    themeScale.value = withSequence(
      withSpring(0.85, { damping: 15, stiffness: 400 }),
      withSpring(1, { damping: 15, stiffness: 400 })
    );
    toggleTheme();
  };

  const { displayed: typewriterText, phase: typewriterPhase } = useTypewriterEffectWithPhase(
    React.useMemo(() => ["DreamSpace", "AR-Experience"], []),
    React.useMemo(() => ({
      typingSpeed: 80,
      pauseDelay: 1200,
      eraseSpeed: 50,
      eraseDelay: 600,
      loop: true,
    }), [])
  );

  // Enhanced blinking cursor animation with modern easing
  const cursorOpacity = useSharedValue(1);
  const cursorScale = useSharedValue(1);

  useEffect(() => {
    const startCursorAnimation = () => {
      cursorOpacity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 600, easing: Easing.inOut(Easing.cubic) }),
          withTiming(0.2, { duration: 400, easing: Easing.inOut(Easing.cubic) }),
        ),
        -1,
        false
      );
      cursorScale.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1.1, { duration: 300, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 300, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false
      );
    };

    startCursorAnimation();

    return () => {
      // Reset values on cleanup
      cursorOpacity.value = 1;
      cursorScale.value = 1;
    };
  }, []); // Empty dependency array to run only once

  const animatedCursorStyle = useAnimatedStyle(() => ({
    opacity: cursorOpacity.value,
    transform: [{ scaleY: cursorScale.value }],
  }));

  return (
    <View
      className={`flex-row items-center justify-between px-5 pb-4 border-b ${isDark
        ? "bg-dark-background border-dark-border/30"
        : "bg-light-background border-light-border/20"
        }`}
      style={{
        ...getHeaderPadding(),
        ...createPlatformShadow({
          shadowColor: isDark ? 'rgba(0, 0, 0, 0.3)' : 'rgba(0, 0, 0, 0.08)',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 1,
          shadowRadius: 3,
          elevation: 2,
        })
      }}
    >
      {/* Menu Button */}
      <AnimatedTouchableOpacity
        onPress={handleMenuPress}
        className={`p-3 rounded-2xl ${isDark
          ? "bg-dark-card/30 active:bg-dark-card/50"
          : "bg-white/70 active:bg-white/90 border border-gray-200/60"
          }`}
        style={[
          menuStyle,
          {
            shadowColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.06)',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 1,
            shadowRadius: isDark ? 3 : 2,
            elevation: isDark ? 2 : 1,
          }
        ]}
      >
        <Menu
          size={22}
          color={isDark ? Colors.dark.text : Colors.light.text}
          strokeWidth={2.2}
        />
      </AnimatedTouchableOpacity>

      {/* Logo with Enhanced Design */}
      <AnimatedTouchableOpacity
        className="flex-row items-center justify-center"
        style={logoStyle}
        onPress={handleLogoPress}
      >
        {/* Enhanced Logo Icon */}
        <View
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-dark items-center justify-center mr-2"
          style={{
            shadowColor: Colors.primary,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 4,
            elevation: 4,
          }}
        >
          <View className="w-8 h-8 rounded-lg bg-primary items-center justify-center">
            <View className="w-6 h-6 rounded-md bg-white/20 items-center justify-center">
              <Text
                className="text-sm font-black text-white"
                style={{
                  textShadowColor: 'rgba(0, 0, 0, 0.3)',
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 2,
                }}
              >
                D
              </Text>
            </View>
          </View>
        </View>

        {/* Enhanced Typewriter Text */}
        <View className="flex-row items-center min-h-[32px]">
          <Text
            className={`text-lg font-black ${isDark ? "text-white" : "text-gray-900"}`}
            style={{
              letterSpacing: 0.3,
              textShadowColor: isDark ? 'rgba(0, 0, 0, 0.3)' : 'rgba(255, 255, 255, 0.8)',
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 1,
            }}
            accessibilityLabel={typewriterText}
          >
            {typewriterText}
            <Animated.Text
              style={[
                {
                  color: Colors.primary,
                  fontWeight: "900",
                  fontSize: 20,
                  textShadowColor: Colors.primary,
                  textShadowOffset: { width: 0, height: 0 },
                  textShadowRadius: 6,
                },
                animatedCursorStyle,
              ]}
            >
              |
            </Animated.Text>
          </Text>
        </View>
      </AnimatedTouchableOpacity>

      {/* Right Side Actions */}
      <View className="flex-row items-center">
        {/* Theme Toggle Button */}
        <AnimatedTouchableOpacity
          onPress={handleThemePress}
          className={`p-3 rounded-2xl ${isDark
            ? "bg-dark-card/30 active:bg-dark-card/50"
            : "bg-white/70 active:bg-white/90 border border-gray-200/60"
            }`}
          style={[
            themeStyle,
            {
              shadowColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.06)',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 1,
              shadowRadius: isDark ? 3 : 2,
              elevation: isDark ? 2 : 1,
            }
          ]}
        >
          {isDark ? (
            <Sun
              size={20}
              color={Colors.semantic.warning.DEFAULT}
              strokeWidth={2.5}
              style={{
                shadowColor: Colors.semantic.warning.DEFAULT,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
              }}
            />
          ) : (
            <Moon
              size={20}
              color="#4F46E5"
              strokeWidth={2.5}
            />
          )}
        </AnimatedTouchableOpacity>

        {/* Spacer */}
        <View className="w-2" />

        {/* Cart Button with Enhanced Badge */}
        <AnimatedTouchableOpacity
          onPress={handleCartPress}
          className={`p-3 rounded-2xl relative ${isDark
            ? "bg-dark-card/30 active:bg-dark-card/50"
            : "bg-white/70 active:bg-white/90 border border-gray-200/60"
            }`}
          style={[
            cartStyle,
            {
              shadowColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.06)',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 1,
              shadowRadius: isDark ? 3 : 2,
              elevation: isDark ? 2 : 1,
            }
          ]}
        >
          <ShoppingCart
            size={20}
            color={isDark ? Colors.dark.text : Colors.light.text}
            strokeWidth={2.5}
          />
          {totalItems > 0 && (
            <View
              className="absolute -top-1 -right-1 bg-primary rounded-full min-w-[22px] h-[22px] items-center justify-center"
              style={{
                shadowColor: Colors.primary,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.4,
                shadowRadius: 4,
                elevation: 6,
              }}
            >
              <Text
                className="text-white text-xs font-bold"
                style={{
                  fontSize: 11,
                  textShadowColor: 'rgba(0, 0, 0, 0.3)',
                  textShadowOffset: { width: 0, height: 0.5 },
                  textShadowRadius: 1,
                }}
              >
                {totalItems > 99 ? '99+' : totalItems}
              </Text>
            </View>
          )}
        </AnimatedTouchableOpacity>
      </View>
    </View>
  );
});

export default Header;
