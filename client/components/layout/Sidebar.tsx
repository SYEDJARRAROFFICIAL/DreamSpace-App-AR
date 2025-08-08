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
  BackHandler,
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
import {
  createPlatformShadow,
  getStatusBarHeight,
  createAndroidBackHandler,
  getSidebarStyles
} from "@/utils/platformStyles";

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
        mass: 0.8,
        damping: 25,
        stiffness: 180,
      });
      overlayOpacity.value = withSpring(1, {
        mass: 0.6,
        damping: 20,
        stiffness: 150,
      });
    } else {
      progress.value = withSpring(0, {
        mass: 0.6,
        damping: 30,
        stiffness: 200,
      });
      overlayOpacity.value = withSpring(0, {
        mass: 0.4,
        damping: 25,
        stiffness: 250,
      });
    }
  }, [isVisible]);

  // Android back button handler
  useEffect(() => {
    if (Platform.OS === 'android' && isVisible) {
      const backHandler = createAndroidBackHandler(onClose);
      return () => backHandler?.remove();
    }
  }, [isVisible, onClose]);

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
              backgroundColor: isDark ? Colors.admin.sidebar : Colors.light.background,
              borderRightWidth: isDark ? 0 : 1,
              borderRightColor: isDark ? 'transparent' : Colors.light.border,
            },
            getSidebarStyles(isDark),
            sidebarStyle,
          ]}
        >
          {/* Header */}
          <Animated.View
            entering={FadeIn.delay(100)}
            exiting={FadeOut}
            style={[
              styles.header,
              {
                backgroundColor: isDark ? Colors.dark.card + '40' : Colors.light.card + '80',
                borderBottomWidth: 1,
                borderBottomColor: isDark ? Colors.dark.border + '30' : Colors.light.border + '40',
              }
            ]}
          >
            <View style={styles.logoContainer}>
              <View style={styles.logoWrapper}>
                <View style={[
                  styles.logoOuter,
                  {
                    backgroundColor: isDark ? Colors.primary + '25' : Colors.primary + '15',
                    shadowColor: Colors.primary,
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 4,
                    elevation: 3,
                  }
                ]}>
                  <View style={[
                    styles.logoMiddle,
                    {
                      backgroundColor: Colors.primary,
                      shadowColor: Colors.primary,
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.3,
                      shadowRadius: 3,
                      elevation: 2,
                    }
                  ]}>
                    <View style={[styles.logoInner, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                      <Text style={[
                        styles.logoText,
                        {
                          textShadowColor: 'rgba(0, 0, 0, 0.3)',
                          textShadowOffset: { width: 0, height: 1 },
                          textShadowRadius: 2,
                        }
                      ]}>D</Text>
                    </View>
                  </View>
                </View>
              </View>
              <View style={styles.brandContainer}>
                <Text style={[
                  styles.brandText,
                  {
                    color: isDark ? Colors.dark.text : Colors.light.text,
                    textShadowColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.8)',
                    textShadowOffset: { width: 0, height: 1 },
                    textShadowRadius: 1,
                  }
                ]}>
                  Dream
                </Text>
                <Text style={[
                  styles.brandText,
                  {
                    color: Colors.primary,
                    textShadowColor: Colors.primary,
                    textShadowOffset: { width: 0, height: 0 },
                    textShadowRadius: 4,
                  }
                ]}>
                  Space
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              style={[
                styles.closeButton,
                {
                  backgroundColor: isDark ? Colors.dark.card + '50' : Colors.light.card + '60',
                  borderRadius: 8,
                }
              ]}
              activeOpacity={0.7}
            >
              <X
                size={20}
                color={isDark ? Colors.dark.text : Colors.light.text}
                strokeWidth={2.5}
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

            <View style={[
              styles.separator,
              {
                backgroundColor: isDark ? Colors.dark.border + '40' : Colors.light.border + '50',
                marginVertical: 20,
                height: 0.5,
              }
            ]} />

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
                index={index + 6}
              />
            ))}

            <View style={[
              styles.separator,
              {
                backgroundColor: isDark ? Colors.dark.border + '40' : Colors.light.border + '50',
                marginVertical: 20,
                height: 0.5,
              }
            ]} />

            <MenuItem
              IconComponent={LogOut}
              label="Logout"
              onPress={() => {
                setShowLogoutConfirm(true);
              }}
              isDark={isDark}
              index={8}
              isDestructive
            />
          </ScrollView>

          {/* Footer */}
          <Animated.View
            entering={FadeIn.delay(300)}
            exiting={FadeOut}
            style={[
              styles.footer,
              {
                backgroundColor: isDark ? Colors.dark.card + '30' : Colors.light.card + '50',
                borderTopWidth: 1,
                borderTopColor: isDark ? Colors.dark.border + '30' : Colors.light.border + '40',
              }
            ]}
          >
            <Text
              style={[
                styles.versionText,
                {
                  color: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText,
                  fontWeight: '500',
                }
              ]}
            >
              Version 1.0.0
            </Text>
            <Text
              style={[
                styles.versionText,
                {
                  color: isDark ? Colors.dark.secondaryText + '80' : Colors.light.secondaryText + '80',
                  fontSize: 12,
                  marginTop: 2,
                }
              ]}
            >
              © 2025 DreamSpace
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
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const iconColor = isDestructive
    ? Colors.semantic.error.DEFAULT
    : isDark
      ? Colors.dark.text
      : Colors.light.text;

  const backgroundColor = isDestructive
    ? isDark
      ? Colors.semantic.error.DEFAULT + '15'
      : Colors.semantic.error.DEFAULT + '08'
    : 'transparent';

  const hoverBackgroundColor = isDestructive
    ? isDark
      ? Colors.semantic.error.DEFAULT + '25'
      : Colors.semantic.error.DEFAULT + '12'
    : isDark
      ? Colors.dark.card + '40'
      : Colors.light.card + '60';

  return (
    <Animated.View
      entering={FadeIn.delay(150 + index * 40)}
      exiting={FadeOut}
      style={animatedStyle}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.menuItem,
          {
            backgroundColor,
            borderWidth: isDark ? 0 : 0.5,
            borderColor: isDark ? 'transparent' : Colors.light.border + '20',
          },
        ]}
        activeOpacity={0.8}
      >
        <View style={[
          styles.menuIconContainer,
          {
            backgroundColor: isDestructive
              ? isDark
                ? Colors.semantic.error.DEFAULT + '20'
                : Colors.semantic.error.DEFAULT + '10'
              : isDark
                ? Colors.primary + '20'
                : Colors.primary + '10',
            borderRadius: 8,
          }
        ]}>
          <IconComponent
            color={isDestructive ? Colors.semantic.error.DEFAULT : Colors.primary}
            size={20}
            strokeWidth={2.2}
          />
        </View>
        <Text
          style={[
            styles.menuLabel,
            {
              color: isDestructive
                ? Colors.semantic.error.DEFAULT
                : isDark
                  ? Colors.dark.text
                  : Colors.light.text,
              fontWeight: '600',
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
    paddingTop: getStatusBarHeight(),
  },
  sidebar: {
    height: '100%',
    zIndex: Platform.OS === 'android' ? 1000 : 1000,
  },
  androidOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    zIndex: 999,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 30,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoWrapper: {
    marginRight: 12,
  },
  logoOuter: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMiddle: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoInner: {
    width: 20,
    height: 20,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 14,
    fontWeight: '900',
    color: 'white',
  },
  brandContainer: {
    flexDirection: 'row',
  },
  brandText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  closeButton: {
    padding: 10,
  },
  menuContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginVertical: 3,
    borderRadius: 14,
  },
  menuIconContainer: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    marginLeft: 16,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  separator: {
    height: 1,
    marginHorizontal: 18,
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  versionText: {
    fontSize: 14,
    textAlign: 'center',
  },
});

export default Sidebar;