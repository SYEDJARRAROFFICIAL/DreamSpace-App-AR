import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, Platform } from "react-native";
import {
  Heart,
  HomeIcon,
  LayoutGrid,
  ShoppingCart,
  User,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { useCart } from "../../context/CartContext";
import Badge from "../ui/Badge";
import { useWishlist } from "@/context/WishlistContext";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";
import clsx from "clsx";
import { getBottomTabBarStyles, createPlatformShadow } from "@/utils/platformStyles";

interface TabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
}

interface TabBarItemProps {
  route: any;
  options: any;
  isFocused: boolean;
  onPress: () => void;
  isDark: boolean;
  wishlist: any[];
  totalItems: number;
  label: string;
}

const TabBarItem: React.FC<TabBarItemProps> = ({
  route,
  options,
  isFocused,
  onPress,
  isDark,
  wishlist,
  totalItems,
  label,
}) => {
  // Subtle scale animation on focus.
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withSpring(isFocused ? 1.05 : 1, {
      damping: 15,
      stiffness: 120,
    });
  }, [isFocused]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // Animate label opacity.
  const labelOpacity = useSharedValue(isFocused ? 1 : 0.7);
  useEffect(() => {
    labelOpacity.value = withTiming(isFocused ? 1 : 0.7, { duration: 200 });
  }, [isFocused]);
  const animatedLabelStyle = useAnimatedStyle(() => ({
    opacity: labelOpacity.value,
  }));

  // Returns the icon with fill effect (if focused) and badge indicators.
  const getIcon = () => {
    const iconColor = isFocused
      ? Colors.primary
      : isDark
        ? Colors.dark.secondaryText
        : Colors.light.secondaryText;
    const size = 22; // Minimal size.
    switch (route.name) {
      case "index":
        return (
          <HomeIcon
            size={size}
            color={iconColor}
            fill={isFocused ? Colors.primary : "transparent"}
            strokeWidth={isFocused ? 2.5 : 1.5}
          />
        );
      case "browse":
        return (
          <LayoutGrid
            size={size}
            color={iconColor}
            fill={isFocused ? Colors.primary : "transparent"}
            strokeWidth={isFocused ? 2.5 : 1.5}
          />
        );
      case "wishlist":
        return (
          <View className="relative">
            <Heart
              size={size}
              color={iconColor}
              fill={isFocused ? Colors.primary : "transparent"}
              strokeWidth={isFocused ? 2.5 : 1.5}
            />
            {wishlist.length > 0 && (
              <Animated.View
                entering={FadeIn.duration(300)}
                exiting={FadeOut.duration(200)}
                className="absolute -top-4 -right-4"
              >
                <Badge
                  className="min-w-[22px] min-h-[22px] border-2 text-xs font-bold"
                  style={{
                    borderColor: isDark ? Colors.dark.card : Colors.light.card,
                    shadowColor: isDark ? Colors.dark.text : Colors.light.text,
                    shadowOpacity: 0.2,
                    shadowRadius: 3,
                    shadowOffset: { width: 0, height: 2 },
                  }}
                  label={
                    wishlist.length > 9 ? "9+" : wishlist.length.toString()
                  }
                  variant="primary"
                  size="small"
                  labelStyle={{
                    color: Colors.light.text,
                  }}
                />
              </Animated.View>
            )}
          </View>
        );
      case "cart":
        return (
          <View className="relative">
            <ShoppingCart
              size={size}
              color={iconColor}
              fill={isFocused ? Colors.primary : "transparent"}
              strokeWidth={isFocused ? 2.5 : 1.5}
            />
            {totalItems > 0 && (
              <Animated.View
                entering={FadeIn.duration(300)}
                exiting={FadeOut.duration(200)}
                className="absolute -top-4 -right-4"
              >
                <Badge
                  style={{
                    borderColor: isDark ? Colors.dark.card : Colors.light.card,
                    shadowColor: isDark ? Colors.dark.text : Colors.light.text,
                    shadowOpacity: 0.2,
                    shadowRadius: 3,
                    shadowOffset: { width: 0, height: 2 },
                  }}
                  label={totalItems > 9 ? "10+" : totalItems.toString()}
                  variant="primary"
                  size="small"
                  labelStyle={{
                    color: Colors.light.text,
                  }}
                />
              </Animated.View>
            )}
          </View>
        );
      case "profile":
        return (
          <User
            size={size}
            color={iconColor}
            fill={isFocused ? Colors.primary : "transparent"}
            strokeWidth={isFocused ? 2.5 : 1.5}
          />
        );
      default:
        return (
          <HomeIcon
            size={size}
            color={iconColor}
            fill={isFocused ? Colors.primary : "transparent"}
            strokeWidth={isFocused ? 2.5 : 1.5}
          />
        );
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="flex-1 items-center justify-center py-2"
    >
      <Animated.View style={animatedStyle}>
        <View
          className={`p-2 rounded-xl items-center justify-center ${isFocused && "border border-primary"}`}
          style={{
            backgroundColor: isDark
              ? Colors.dark.card
              : Colors.light.card
          }}
        >
          {getIcon()}
        </View>
      </Animated.View>
      <Animated.Text
        className={`mt-1 text-xs font-semibold ${isFocused
          ? "text-primary"
          : isDark
            ? "text-dark-secondary-text"
            : "text-light-secondary-text"
          }`}
        style={animatedLabelStyle}
        numberOfLines={1}
      >
        {label}
      </Animated.Text>
      {isFocused && (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
          className="mt-1 bg-primary rounded-full"
          style={{ width: 20, height: 2 }}
        />
      )}
    </TouchableOpacity>
  );
};

export const BottomTabBar: React.FC<TabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const { isDark } = useTheme();
  const { totalItems } = useCart();
  const { wishlist } = useWishlist();

  return (
    <View
      className="absolute left-6 right-6 bottom-2 flex-row rounded-3xl py-1"
      style={{
        ...getBottomTabBarStyles(isDark),
        backgroundColor: isDark
          ? Colors.dark.card + 'F0' // 95% opacity
          : Colors.light.card + 'F0' // 95% opacity
      }}
    >
      {state.routes.map((route: any) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel || options.title || route.name;
        const isFocused = state.index === state.routes.indexOf(route);
        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TabBarItem
            key={route.key}
            route={route}
            options={options}
            isFocused={isFocused}
            onPress={onPress}
            isDark={isDark}
            wishlist={wishlist}
            totalItems={totalItems}
            label={label}
          />
        );
      })}
    </View>
  );
};
