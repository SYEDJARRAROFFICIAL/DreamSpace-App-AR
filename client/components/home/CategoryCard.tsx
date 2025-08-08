import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { Category } from "../../types";
import clsx from "clsx";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

interface CategoryCardProps {
  category: Category;
  onPress: (category: Category) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  onPress,
}) => {
  const { isDark } = useTheme();
  const scale = useSharedValue(1);
  const imageScale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const imageAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: imageScale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { damping: 20, stiffness: 400 });
    imageScale.value = withSpring(1.05, { damping: 20, stiffness: 400 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 20, stiffness: 400 });
    imageScale.value = withSpring(1, { damping: 20, stiffness: 400 });
  };

  const handlePress = () => {
    onPress(category);
  };

  return (
    <AnimatedTouchableOpacity
      className="w-[48%] h-[135px] rounded-2xl mb-4 overflow-hidden relative"
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      style={[
        animatedStyle,
        {
          backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
          shadowColor: isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.12)',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 1,
          shadowRadius: isDark ? 10 : 15,
          elevation: 8,
          borderWidth: isDark ? 1 : 0.5,
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
        }
      ]}
    >
      {/* Enhanced Image with Zoom Effect */}
      <Animated.View
        className="w-full h-full absolute rounded-2xl overflow-hidden"
        style={imageAnimatedStyle}
      >
        <Image
          source={{ uri: category.image }}
          className="w-full h-full"
          resizeMode="cover"
          style={{
            backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
          }}
        />

        {/* Enhanced gradient overlay system */}
        <LinearGradient
          colors={[
            'transparent',
            'transparent',
            'transparent',
            isDark ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.25)',
            isDark ? 'rgba(0,0,0,0.85)' : 'rgba(0,0,0,0.7)',
          ]}
          className="absolute inset-0"
          style={{ borderRadius: 16 }}
        />

        {/* Glass-morphism top highlight */}
        <LinearGradient
          colors={[
            isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.3)',
            isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.15)',
            'transparent'
          ]}
          className="absolute top-0 left-0 right-0 h-2/5"
          style={{ borderTopLeftRadius: 16, borderTopRightRadius: 16 }}
        />
      </Animated.View>

      {/* Premium Text Container */}
      <View className="absolute bottom-0 left-0 right-0">
        <LinearGradient
          colors={[
            'transparent',
            isDark
              ? 'rgba(0, 0, 0, 0.85)'
              : 'rgba(255, 255, 255, 0.92)'
          ]}
          className="px-4 py-4"
          style={{ borderBottomLeftRadius: 16, borderBottomRightRadius: 16 }}
        >
          <Text
            className={clsx(
              "text-sm font-semibold ml-2",
              isDark ? "text-white" : "text-gray-800"
            )}
            numberOfLines={1}
            style={{
              textShadowColor: isDark
                ? 'rgba(0, 0, 0, 0.8)'
                : 'rgba(255, 255, 255, 0.8)',
              textShadowOffset: { width: 0, height: 0.5 },
              textShadowRadius: 1,
              letterSpacing: 0.3,
              lineHeight: 18,
            }}
          >
            {category.name}
          </Text>

          {/* Subtle accent line */}
          <View
            className="mt-2 rounded-full"
            style={{
              width: 20,
              height: 2,
              backgroundColor: Colors.primary,
              shadowColor: Colors.primary,
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.4,
              shadowRadius: 2,
              elevation: 2,
            }}
          />
        </LinearGradient>
      </View>

      {/* Premium inner glow effect */}
      <View
        className="absolute inset-0 rounded-2xl"
        style={{
          borderWidth: 1,
          borderColor: isDark
            ? 'rgba(255, 255, 255, 0.12)'
            : 'rgba(255, 255, 255, 0.6)',
          pointerEvents: 'none',
          shadowColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.8)',
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 1,
          shadowRadius: 1,
        }}
      />
    </AnimatedTouchableOpacity>
  );
};

export default CategoryCard;