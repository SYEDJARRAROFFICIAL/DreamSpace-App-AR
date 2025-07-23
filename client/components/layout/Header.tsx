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

  useEffect(() => {
    if (phase === 'typing') {
      if (charIndex < texts[textIndex].length) {
        timeoutRef.current = setTimeout(() => {
          setDisplayed((prev) => prev + texts[textIndex][charIndex]);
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
          setTextIndex((i) => (i + 1) % texts.length);
        }, eraseDelay);
      }
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [phase, charIndex, textIndex, texts, typingSpeed, pauseDelay, eraseSpeed, eraseDelay]);

  return { displayed, phase };
}

export const Header: React.FC<HeaderProps> = ({ onMenuPress, onCartPress }) => {
  const { theme, toggleTheme, isDark } = useTheme();
  const { totalItems } = useCart();
  const logoScale = useSharedValue(1);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  const handleLogoPress = () => {
    logoScale.value = withSequence(
      withSpring(1.1, { damping: 10 }),
      withSpring(1, { damping: 10 })
    );
  };

  const { displayed: typewriterText, phase: typewriterPhase } = useTypewriterEffectWithPhase([
    "DreamSpace",
    "AR-Experience",
  ], {
    typingSpeed: 80,
    pauseDelay: 1200,
    eraseSpeed: 50,
    eraseDelay: 600,
    loop: true,
  });

  // Blinking and expanding cursor animation (VS Code style)
  const cursorOpacity = useSharedValue(1);
  const cursorScaleX = useSharedValue(1);
  useEffect(() => {
    cursorOpacity.value = withRepeat(
      withTiming(0, { duration: 400, easing: Easing.linear }),
      -1,
      true
    );
    cursorScaleX.value = withRepeat(
      withSequence(
        withTiming(1.4, { duration: 200, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
    return () => {
      cursorOpacity.value = 1;
      cursorScaleX.value = 1;
    };
  }, []);
  const animatedCursorStyle = useAnimatedStyle(() => ({
    opacity: cursorOpacity.value,
    transform: [{ scaleX: cursorScaleX.value }],
  }));

  return (
    <View
      className={`flex-row items-center justify-between px-4 pb-3 ${Platform.OS === "web" ? "pt-2" : "pt-4"
        } border-b border-b-[rgba(0,0,0,0.05)] ${isDark ? "bg-dark-background" : "bg-light-background"
        }`}
    >
      <TouchableOpacity
        onPress={() => {
          console.log('Menu button pressed');
          onMenuPress();
        }}
        className="p-2"
      >
        <Menu size={24} color={isDark ? Colors.dark.text : Colors.light.text} />
      </TouchableOpacity>

      <AnimatedTouchableOpacity
        className="flex-row items-center justify-center flex-wrap"
        style={logoStyle}
        onPress={handleLogoPress}
      >
        <View className="w-10 h-10 rounded-xl bg-primary/10 items-center justify-center mb-3">
          <View
            className="w-8 h-8 rounded-lg bg-primary-dark items-center justify-center"
            style={{
              shadowColor: Colors.primary,
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.2,
              shadowRadius: 2,
              elevation: 2,
            }}
          >
            <View className="w-6 h-6 rounded-lg bg-primary items-center justify-center">
              <Text className="text-md font-extrabold text-white">D</Text>
            </View>
          </View>
        </View>
        <View className="flex-row items-center min-h-10 ml-2">
          <Text
            className={`text-2xl font-bold ${isDark ? "text-white" : "text-black"}`}
            style={{ letterSpacing: 1 }}
            accessibilityLabel={typewriterText}
          >
            {typewriterText}
            <Animated.Text
              style={[
                {
                  color: Colors.primary,
                  fontWeight: "bold",
                  fontSize: 24,
                },
                animatedCursorStyle,
              ]}
            >
              |
            </Animated.Text>
          </Text>
        </View>
      </AnimatedTouchableOpacity>

      <View className="flex-row items-center">
        <TouchableOpacity onPress={toggleTheme} className="p-2">
          {isDark ? (
            <Sun size={24} color={Colors.dark.text} />
          ) : (
            <Moon size={24} color={Colors.light.text} />
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={onCartPress} className="p-2 relative">
          <ShoppingCart
            size={24}
            color={isDark ? Colors.dark.text : Colors.light.text}
          />
          {totalItems > 0 && (
            <View className="absolute top-0.5 right-0.5">
              <Badge
                label={totalItems}
                variant="primary"
                size="small"
                style={{
                  minWidth: 20,
                  height: 20,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              />
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Header;
