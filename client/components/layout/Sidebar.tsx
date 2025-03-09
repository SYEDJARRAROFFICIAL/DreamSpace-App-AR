import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Modal,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import {
  ShoppingBag,
  Heart,
  User,
  Settings,
  CircleHelp as HelpCircle,
  LogOut,
  X,
  HomeIcon,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";

const { width, height } = Dimensions.get("window");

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
  const slideAnim = useSharedValue(-width);

  React.useEffect(() => {
    slideAnim.value = withTiming(isVisible ? 0 : -width, { duration: 300 });
  }, [isVisible, slideAnim]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: slideAnim.value }],
    };
  });

  const handleNavigate = (screen: string) => {
    onNavigate(screen);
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
          style={[
            animatedStyle,
            {
              shadowColor: isDark ? "#ffffff20" : "#00000020",
            },
          ]}
          className={`w-[75%] max-w-[300px] h-full shadow-xl z-10 ${
            isDark ? "bg-dark-background" : "bg-light-background"
          }`}
        >
          {/* Header */}
          <View className="flex-row justify-between items-center px-5 py-4 border-b border-black/10 dark:border-white/10">
            <Text
              className={`text-xl font-bold ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              DreamSpace
            </Text>
            <TouchableOpacity
              onPress={onClose}
              className="p-1 active:opacity-70"
            >
              <X
                size={24}
                color={isDark ? Colors.dark.text : Colors.light.text}
              />
            </TouchableOpacity>
          </View>

          {/* Menu Items */}
          <ScrollView className="flex-1">
            <MenuItem
              icon={<HomeIcon size={20} color={Colors.primary} />}
              label="Home"
              onPress={() => handleNavigate("home")}
              isDark={isDark}
              isActive={true}
            />
            <MenuItem
              icon={<ShoppingBag size={20} color={Colors.primary} />}
              label="Categories"
              onPress={() => handleNavigate("categories")}
              isDark={isDark}
            />
            <MenuItem
              icon={<Heart size={20} color={Colors.primary} />}
              label="Wishlist"
              onPress={() => handleNavigate("wishlist")}
              isDark={isDark}
            />
            <MenuItem
              icon={<User size={20} color={Colors.primary} />}
              label="Profile"
              onPress={() => handleNavigate("profile")}
              isDark={isDark}
            />

            <View className="h-[1px] bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/10 my-3 mx-5" />

            <MenuItem
              icon={
                <Settings
                  size={20}
                  color={
                    isDark
                      ? Colors.dark.secondaryText
                      : Colors.light.secondaryText
                  }
                />
              }
              label="Settings"
              onPress={() => handleNavigate("settings")}
              isDark={isDark}
            />
            <MenuItem
              icon={
                <HelpCircle
                  size={20}
                  color={
                    isDark
                      ? Colors.dark.secondaryText
                      : Colors.light.secondaryText
                  }
                />
              }
              label="Help & Support"
              onPress={() => handleNavigate("help")}
              isDark={isDark}
            />
            <MenuItem
              icon={<LogOut size={20} color={Colors.common.error} />}
              label="Logout"
              onPress={() => {}}
              isDark={isDark}
              className={`${isDark ? "bg-dark-error/10" : "bg-light-error/10"}`}
            />
          </ScrollView>

          {/* Footer */}
          <View className="px-5 py-4 border-t border-black/10 dark:border-white/10">
            <Text
              className={`text-xs text-center ${
                isDark ? "text-dark-secondaryText" : "text-light-secondaryText"
              }`}
            >
              Version 1.0.0
            </Text>
          </View>
        </Animated.View>

        <TouchableOpacity
          className="flex-1 bg-black/50 active:bg-black/60 dark:bg-white/10 dark:active:bg-white/20"
          onPress={onClose}
          activeOpacity={1}
        />
      </View>
    </Modal>
  );
};

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  isDark: boolean;
  textColor?: string;
  isActive?: boolean;
  className?: string;
}

const MenuItem: React.FC<MenuItemProps> = ({
  icon,
  label,
  onPress,
  isDark,
  textColor,
  isActive = false,
}) => {
  return (
    <TouchableOpacity
      className={`flex-row items-center py-3 px-5 mx-2 rounded-lg active:opacity-70 ${
        isActive ? (isDark ? "bg-dark-primary/20" : "bg-light-primary/20") : ""
      }`}
      onPress={onPress}
    >
      <View
        className={`w-8 h-8 rounded-lg items-center justify-center ${
          isActive ? "bg-primary/10" : ""
        }`}
      >
        {icon}
      </View>
      <Text
        className={`text-sm ml-3 font-medium ${
          textColor || (isDark ? "text-dark-text" : "text-light-text")
        }`}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export default Sidebar;
