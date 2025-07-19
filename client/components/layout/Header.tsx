import React from "react";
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
} from "react-native-reanimated";

interface HeaderProps {
  onMenuPress: () => void;
  onCartPress: () => void;
}

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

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
        <View className="flex-row">
          <Text
            className={`text-2xl font-bold ${isDark ? "text-white" : "text-black"
              }`}
          >
            Dream
          </Text>
          <Text className="text-2xl font-bold text-primary">Space</Text>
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
