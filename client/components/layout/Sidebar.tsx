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
  StatusBar,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeIn,
  FadeOut,
  interpolate,
  Extrapolation,
  runOnJS,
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
  Box,
  Brain,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import clsx from "clsx";
import { BlurView } from "expo-blur";
import { router } from "expo-router";
import ConfirmDialog from "../ui/ConfirmDialog";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");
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
  const overlayOpacity = useSharedValue(0);
  const [showLogoutConfirm, setShowLogoutConfirm] = React.useState(false);

  useEffect(() => {
    console.log('Sidebar visibility changed:', isVisible);
    if (isVisible) {
      progress.value = withSpring(1, {
        mass: 0.7,
        damping: 20,
        stiffness: 120,
      });
      overlayOpacity.value = withSpring(1, {
        mass: 0.5,
        damping: 15,
        stiffness: 100,
      });
    } else {
      progress.value = withSpring(0, {
        mass: 0.5,
        damping: 25,
        stiffness: 150,
      });
      overlayOpacity.value = withSpring(0, {
        mass: 0.3,
        damping: 20,
        stiffness: 200,
      });
    }
  }, [isVisible]);

  const sidebarStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(
          progress.value,
          [0, 1],
          [-SIDEBAR_WIDTH - 50, 0], // Add extra offset for Android
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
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
      arProducts: "/pages/ar/ar-products",
      aiRecommendations: "/pages/ai-recommendations",
    };

    try {
      router.push((routes[screen as keyof typeof routes] || "/(tabs)") as any);
    } catch (error) {
      console.warn("Navigation error:", error);
    }
    onClose();
  };

  const handleClose = () => {
    onClose();
  };

  if (!isVisible) return null;

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent={Platform.OS === 'ios'}
      hardwareAccelerated={Platform.OS === 'android'}
    >
      <View style={styles.container}>
        {/* Overlay */}
        <Animated.View style={[StyleSheet.absoluteFillObject, overlayStyle]}>
          {Platform.OS === "ios" ? (
            <BlurView
              style={StyleSheet.absoluteFillObject}
              intensity={40}
              tint={isDark ? "dark" : "light"}
            />
          ) : (
            <View style={[StyleSheet.absoluteFillObject, styles.androidOverlay]} />
          )}
          <TouchableOpacity
            style={StyleSheet.absoluteFillObject}
            onPress={handleClose}
            activeOpacity={1}
            accessible={false}
          />
        </Animated.View>

        {/* Sidebar */}
        <Animated.View
          style={[
            styles.sidebar,
            {
              width: SIDEBAR_WIDTH,
              backgroundColor: isDark ? Colors.dark.background : Colors.light.background,
            },
            sidebarStyle,
          ]}
        >
          {/* Header */}
          <Animated.View
            entering={FadeIn.delay(50)}
            exiting={FadeOut}
            style={styles.header}
          >
            <View style={styles.logoContainer}>
              <View style={styles.logoWrapper}>
                <View style={[styles.logoOuter, { backgroundColor: isDark ? Colors.primary + '20' : Colors.primary + '10' }]}>
                  <View style={[styles.logoMiddle, { backgroundColor: Colors.primary }]}>
                    <View style={[styles.logoInner, { backgroundColor: Colors.primary }]}>
                      <Text style={styles.logoText}>D</Text>
                    </View>
                  </View>
                </View>
              </View>
              <View style={styles.brandContainer}>
                <Text style={[styles.brandText, { color: isDark ? Colors.dark.text : Colors.light.text }]}>
                  Dream
                </Text>
                <Text style={[styles.brandText, { color: Colors.primary }]}>
                  Space
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
              activeOpacity={0.7}
            >
              <X
                size={24}
                color={isDark ? Colors.dark.text : Colors.light.text}
              />
            </TouchableOpacity>
          </Animated.View>

          {/* Main Menu */}
          <ScrollView style={styles.menuContainer} showsVerticalScrollIndicator={false}>
            {[
              { icon: HomeIcon, label: "Home", screen: "home" },
              { icon: LayoutGrid, label: "Browse", screen: "categories" },
              { icon: Brain, label: "AI Recommendations", screen: "aiRecommendations" },
              { icon: Box, label: "AR Products", screen: "arProducts" },
              { icon: Heart, label: "Wishlist", screen: "wishlist" },
              { icon: User, label: "Profile", screen: "profile" },
            ].map((item, index) => (
              <MenuItem
                key={item.label}
                IconComponent={item.icon}
                label={item.label}
                onPress={() => handleNavigate(item.screen)}
                isDark={isDark}
                index={index}
              />
            ))}

            <View style={[styles.separator, { backgroundColor: isDark ? Colors.dark.border : Colors.light.border }]} />

            {[
              { icon: Settings, label: "Settings", screen: "settings" },
              { icon: HelpCircle, label: "Help", screen: "help" },
            ].map((item, index) => (
              <MenuItem
                key={item.label}
                IconComponent={item.icon}
                label={item.label}
                onPress={() => handleNavigate(item.screen)}
                isDark={isDark}
                index={index + 5}
              />
            ))}

            <View style={[styles.separator, { backgroundColor: isDark ? Colors.dark.border : Colors.light.border }]} />

            <MenuItem
              IconComponent={LogOut}
              label="Logout"
              onPress={() => {
                setShowLogoutConfirm(true);
              }}
              isDark={isDark}
              index={7}
              isDestructive
            />
          </ScrollView>

          {/* Footer */}
          <Animated.View
            entering={FadeIn.delay(200)}
            exiting={FadeOut}
            style={styles.footer}
          >
            <Text
              style={[
                styles.versionText,
                { color: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText }
              ]}
            >
              Version 1.0.0
            </Text>
          </Animated.View>
        </Animated.View>

        {/* ConfirmDialog for logout confirmation */}
        <ConfirmDialog
          visible={showLogoutConfirm}
          title="Logout?"
          description="Are you sure you want to logout?"
          iconType="danger"
          confirmLabel="Logout"
          cancelLabel="Cancel"
          onConfirm={() => {
            setShowLogoutConfirm(false);
            // TODO: Add actual logout logic here
            console.log("Logout confirmed");
          }}
          onCancel={() => setShowLogoutConfirm(false)}
          loading={false}
        />
      </View>
    </Modal>
  );
};

interface MenuItemProps {
  IconComponent: React.ComponentType<any>;
  label: string;
  onPress: () => void;
  isDark: boolean;
  index: number;
  isDestructive?: boolean;
}

const MenuItem: React.FC<MenuItemProps> = ({
  IconComponent,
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

  const backgroundColor = isDestructive
    ? isDark
      ? Colors.common.error + '20'
      : Colors.common.error + '10'
    : 'transparent';

  return (
    <Animated.View entering={FadeIn.delay(100 + index * 30)} exiting={FadeOut}>
      <TouchableOpacity
        onPress={onPress}
        style={[
          styles.menuItem,
          { backgroundColor },
        ]}
        activeOpacity={0.7}
      >
        <View style={styles.menuIconContainer}>
          <IconComponent color={iconColor} size={22} />
        </View>
        <Text
          style={[
            styles.menuLabel,
            {
              color: isDestructive
                ? Colors.common.error
                : isDark
                  ? Colors.dark.text
                  : Colors.light.text,
            },
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0,
  },
  sidebar: {
    height: '100%',
    elevation: Platform.OS === 'android' ? 16 : 8,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    zIndex: Platform.OS === 'android' ? 1000 : 1000,
    borderTopRightRadius: Platform.OS === 'android' ? 16 : 0,
    borderBottomRightRadius: Platform.OS === 'android' ? 16 : 0,
  },
  androidOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 999,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 16,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoWrapper: {
    marginRight: 12,
  },
  logoOuter: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMiddle: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  logoInner: {
    width: 16,
    height: 16,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 12,
    fontWeight: '800',
    color: 'white',
  },
  brandContainer: {
    flexDirection: 'row',
  },
  brandText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 8,
  },
  menuContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 2,
    borderRadius: 12,
  },
  menuIconContainer: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    marginLeft: 16,
    fontSize: 16,
    fontWeight: '600',
  },
  separator: {
    height: 1,
    marginHorizontal: 16,
    marginVertical: 16,
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
  },
  versionText: {
    fontSize: 14,
    textAlign: 'center',
  },
});

export default Sidebar;