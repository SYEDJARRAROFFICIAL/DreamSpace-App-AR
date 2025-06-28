import React, { useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Modal,
  Platform,
  StyleSheet,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeIn,
  FadeOut,
  interpolate,
  Extrapolate,
  Extrapolation,
} from "react-native-reanimated";
import {
  HomeIcon,
  ShoppingBag,
  Heart,
  User,
  Settings,
  CircleHelp as HelpCircle,
  LogOut,
  X,
  Menu,
  LayoutGrid,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import clsx from "clsx";
import { BlurView } from "expo-blur";
import { router } from "expo-router";

const { width: screenWidth } = Dimensions.get("window");
const SIDEBAR_WIDTH = Math.min(screenWidth * 0.8, 300);

interface SidebarProps {
  isVisible: boolean;
  onClose: () => void;
  onNavigate: (screen: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isVisible,
  onClose,
  onNavigate,
}) => {
  const { isDark } = useTheme();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withSpring(isVisible ? 1 : 0, {
      mass: 0.7,
      damping: 20,
      stiffness: 120,
    });
  }, [isVisible]);

  // const animatedStyle = useAnimatedStyle(() => ({
  //   transform: [
  //     { translateX: interpolate(progress.value, [0, 1], [-width, 0]) },
  //   ],
  // }));

  const sidebarStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(progress.value, [0, 1], [-SIDEBAR_WIDTH, 0], {
          extrapolateLeft: Extrapolation.CLAMP, // Updated extrapolation
          extrapolateRight: Extrapolation.CLAMP,
        }),
      },
    ],
    width: SIDEBAR_WIDTH,
  }));

  const blurIntensity = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const handleNavigate = (screen: string) => {
    const routes = {
      home: "/(tabs)",
      categories: "/(tabs)/browse",
      cart: "/(tabs)/cart",
      profile: "/(tabs)/profile",
      wishlist: "/(tabs)/wishlist",
      settings: "/pages/setting",
      help: "/pages/sidebar/help",
    };
    router.push((routes[screen as keyof typeof routes] || "/(tabs)") as any);
    onClose();
  };

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View className="flex-1 flex-row pt-12">
        <Animated.View
          style={[sidebarStyle]}
          className={clsx(
            "w-[75%] w-max-[320px] z-10 h-full",
            isDark ? "bg-dark-background" : "bg-light-background",
            "shadow-sm shadow-black/20 elevation"
          )}
        >
          {/* Header */}
          <Animated.View
            entering={FadeIn.delay(50)}
            exiting={FadeOut}
            className="flex-row justify-between items-center px-6 py-6"
          >
            <View className="flex-row items-center justify-center flex-wrap">
              <View className="w-8 h-8 rounded-lg bg-primary/10 items-center justify-center mb-3">
                <View className="w-6 h-6 rounded-md bg-primary-dark items-center justify-center shadow-sm shadow-primary">
                  <View className="w-4 h-4 rounded-md bg-primary items-center justify-center">
                    <Text className="text-xs font-extrabold text-white ">
                      D
                    </Text>
                  </View>
                </View>
              </View>
              <View className="flex-row">
                <Text
                  className={`text-xl font-bold ${isDark ? "text-white" : "text-black"
                    }`}
                >
                  Dream
                </Text>
                <Text className="text-xl font-bold text-primary">Space</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="p-2 active:opacity-70"
            >
              <Menu
                size={24}
                color={isDark ? Colors.dark.text : Colors.light.text}
              />
            </TouchableOpacity>
          </Animated.View>

          {/* Main Menu */}
          <ScrollView className="flex-1">
            {[
              { icon: <HomeIcon size={22} />, label: "Home", screen: "home" },
              {
                icon: <LayoutGrid size={22} />,
                label: "browse",
                screen: "categories",
              },
              {
                icon: <Heart size={22} />,
                label: "Wishlist",
                screen: "wishlist",
              },
              { icon: <User size={22} />, label: "Profile", screen: "profile" },
            ].map((item, index) => (
              <MenuItem
                key={item.label}
                icon={item.icon}
                label={item.label}
                onPress={() => handleNavigate(item.screen)}
                isDark={isDark}
                index={index}
              />
            ))}

            <View className="h-px bg-gray-200 dark:bg-gray-700 my-4 mx-6" />

            {[
              {
                icon: <Settings size={22} />,
                label: "Settings",
                screen: "settings",
              },
              { icon: <HelpCircle size={22} />, label: "Help", screen: "help" },
            ].map((item, index) => (
              <MenuItem
                key={item.label}
                icon={item.icon}
                label={item.label}
                onPress={() => handleNavigate(item.screen)}
                isDark={isDark}
                index={index + 4}
              />
            ))}

            <View className="h-px bg-gray-200 dark:bg-gray-700 my-4 mx-6" />

            <MenuItem
              icon={<LogOut size={22} />}
              label="Logout"
              onPress={() => { }}
              isDark={isDark}
              index={6}
              isDestructive
            />
          </ScrollView>

          {/* Footer */}
          <Animated.View
            entering={FadeIn.delay(200)}
            exiting={FadeOut}
            className="px-6 py-4"
          >
            <Text
              className={clsx(
                "text-sm text-center",
                isDark
                  ? "text-dark-secondary-text"
                  : "text-light-secondary-text"
              )}
            >
              Version 1.0.0
            </Text>
          </Animated.View>
        </Animated.View>

        <Animated.View style={[StyleSheet.absoluteFill, blurIntensity]}>
          {Platform.OS === "ios" ? (
            <BlurView
              style={StyleSheet.absoluteFill}
              intensity={40}
              tint={isDark ? "dark" : "light"}
            />
          ) : (
            <View className="flex-1 bg-black/50" />
          )}
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            activeOpacity={1}
          />
        </Animated.View>
      </View>
    </Modal>
  );
};

interface MenuItemProps {
  icon: React.ReactElement<{
    color?: string;
    size?: number;
    stroke?: string | number;
  }>;
  label: string;
  onPress: () => void;
  isDark: boolean;
  index: number;
  isDestructive?: boolean;
}

const MenuItem: React.FC<MenuItemProps> = ({
  icon,
  label,
  onPress,
  isDark,
  index,
  isDestructive = false,
}) => {
  const iconColor = isDestructive
    ? Colors.common.error
    : isDark
      ? Colors.dark.text
      : Colors.light.text;

  return (
    <Animated.View entering={FadeIn.delay(100 + index * 30)} exiting={FadeOut}>
      <TouchableOpacity
        onPress={onPress}
        className={clsx(
          "flex-row items-center py-3 px-6 mx-4 rounded-xl active:opacity-70",
          isDestructive && (isDark ? "bg-dark-error/10" : "bg-light-error/10")
        )}
      >
        <View className="w-8 h-8 items-center justify-center">
          {React.cloneElement(icon, { color: iconColor, size: 22 })}
        </View>
        <Text
          className={clsx(
            "ml-4 font-semibold text-base",
            isDark ? "text-dark-text" : "text-light-text",
            isDestructive && "text-error"
          )}
        >
          {label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default Sidebar;
