import React, { useEffect, useState, useRef, useCallback } from "react";
import { View, Text, Image, TouchableOpacity, ScrollView, Animated, RefreshControl } from "react-native";
import { router, useFocusEffect } from "expo-router";
import {
  User,
  ShoppingBag,
  Heart,
  MapPin,
  CreditCard,
  Bell,
  HelpCircle,
  LogOut,
  AlertTriangle,
  Loader,
  Loader2, // Added for warning icon
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import { useAuthStore } from "@/store/authStore";
import { useAddressStore } from "@/store/addressStore";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

export default function ProfileScreen() {
  const { isDark } = useTheme();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [isOptimisticUpdate, setIsOptimisticUpdate] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { logout, isLoading, userProfile, customer } = useAuthStore();

  // Animation for spinning loader
  const spinValue = useRef(new Animated.Value(0)).current;
  const previousAvatarUrl = useRef<string | null>(null);
  const spinAnimation = useRef<Animated.CompositeAnimation | null>(null); useEffect(() => {
    // Only fetch profile if we don't have customer data or if it's not currently loading
    if (!customer && !isLoading) {
      userProfile().catch((error) => {
        console.error("Failed to fetch user profile:", error);
      });
    }
  }, [userProfile, customer, isLoading]);

  // Handle screen focus to detect return from edit-profile
  useFocusEffect(
    React.useCallback(() => {
      // Only set optimistic update if we have customer data (indicating we're returning from edit)
      // and the avatar is a local file (indicating it was just updated)
      if (customer?.avatar?.startsWith('file://')) {
        setIsOptimisticUpdate(true);

        // Reset the flag after a short delay
        const timer = setTimeout(() => {
          setIsOptimisticUpdate(false);
        }, 500); // Reduced to 500ms as it should be quick

        return () => clearTimeout(timer);
      } else {
        // If no local file avatar, ensure optimistic update is false
        setIsOptimisticUpdate(false);
      }
    }, [customer?.avatar])
  );

  // Refresh handler
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await userProfile();
    } catch (error) {
      console.error("Error refreshing profile:", error);
    } finally {
      setRefreshing(false);
    }
  }, [userProfile]);

  useEffect(() => {
    const currentAvatarUrl = customer?.avatar || null;

    // Only show loading if avatar URL actually changed
    if (currentAvatarUrl !== previousAvatarUrl.current) {
      previousAvatarUrl.current = currentAvatarUrl;

      if (currentAvatarUrl) {
        // Don't show loading if this is an optimistic update with local file
        const isLocalFile = currentAvatarUrl.startsWith('file://');

        if (isLocalFile && isOptimisticUpdate) {
          setImageLoading(false);
        } else if (!isLocalFile) {
          // Only show loading for remote URLs (uploaded images)
          setImageLoading(true);
        } else {
          setImageLoading(false);
        }
      } else {
        setImageLoading(false);
      }
    }
  }, [customer?.avatar, isOptimisticUpdate]);

  // Spinning animation effect
  useEffect(() => {
    if (imageLoading) {
      // Reset animation value and start spinning
      spinValue.setValue(0);
      spinAnimation.current = Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      );
      spinAnimation.current.start();
    } else {
      // Stop animation when not loading
      if (spinAnimation.current) {
        spinAnimation.current.stop();
        spinAnimation.current = null;
      }
    }

    // Cleanup function
    return () => {
      if (spinAnimation.current) {
        spinAnimation.current.stop();
        spinAnimation.current = null;
      }
    };
  }, [imageLoading, spinValue]);

  // Create the spinning interpolation
  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleNavigate = (screen: string) => {
    const routes = {
      home: "/(tabs)",
      categories: "/(tabs)/browse",
      cart: "/(tabs)/cart",
      profile: "/(tabs)/profile",
    };
    router.push((routes[screen as keyof typeof routes] || "/(tabs)") as any);
  };

  const handleLogout = async () => {
    await logout();
    useAddressStore.getState().clearAddresses();
    router.replace("/(auth)/login");
  };

  const renderMenuItem = (
    icon: React.ReactNode,
    title: string,
    onPress: () => void
  ) => (
    <TouchableOpacity
      className={`flex-row items-center py-4 px-4 mx-4 mb-2 rounded-xl ${isDark ? "bg-dark-card" : "bg-light-card"
        }`}
      onPress={onPress}
    >
      {icon}
      <Text
        className={`ml-4 text-base ${isDark ? "text-dark-text" : "text-light-text"}`}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View
      className={`flex-1 ${isDark ? "bg-dark-background" : "bg-light-background"
        }`}
    >
      <Header
        onMenuPress={() => setSidebarVisible(true)}
        onCartPress={() => router.push("/(tabs)/cart")}
      />

      <Sidebar
        isVisible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        onNavigate={handleNavigate}
      />

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={isDark ? Colors.primary : Colors.primary}
            colors={[isDark ? Colors.primary : Colors.primary]}
          />
        }
      >
        {/* Profile Header */}
        <View className="flex-row items-center px-4 py-6">
          <View
            className={`w-20 h-20 rounded-full items-center justify-center ${isDark ? "bg-dark-card" : "bg-light-card"
              }`}
          >
            {customer?.avatar ? (
              <View className="w-full h-full rounded-full relative">
                {imageLoading && (
                  <View className={`absolute inset-0 rounded-full items-center justify-center z-10 ${isDark ? "bg-dark-card" : "bg-light-card"}`} >
                    <Animated.View style={{ transform: [{ rotate: spin }] }}>
                      <Loader2
                        size={24}
                        color={Colors.primary}
                      />
                    </Animated.View>
                  </View>
                )}
                <Image
                  source={{ uri: customer?.avatar || '' }}
                  className="w-full h-full rounded-full"
                  resizeMode="cover"
                  onLoadStart={() => {
                    // Only show loading for remote URLs, not local files
                    const isLocalFile = customer?.avatar?.startsWith('file://');
                    if (!isLocalFile) {
                      setImageLoading(true);
                    }
                  }}
                  onLoadEnd={() => setImageLoading(false)}
                  onError={() => setImageLoading(false)}
                />
              </View>
            ) : (
              <User size={40} color={Colors.primary} />
            )}
          </View>

          <View className="flex-1 ml-4">
            {isLoading ? (
              <Loader2
                size={24}
                color={isDark ? Colors.dark.text : Colors.light.text}
              />
            ) : customer ? (
              <>
                <Text
                  className={`text-xl font-bold ${isDark ? "text-dark-text" : "text-light-text"
                    }`}
                >
                  {customer.username || "User"}
                </Text>
                <Text
                  className={`text-sm ${isDark
                    ? "text-dark-secondary-text"
                    : "text-light-secondary-text"
                    }`}
                >
                  {customer.email || "No email provided"}
                </Text>

                {/* Phone number section with warning */}
                {customer.phoneNumber ? (
                  <Text
                    className={`text-sm mt-1 ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                      }`}
                  >
                    Phone: {customer.phoneNumber}
                  </Text>
                ) : (
                  <TouchableOpacity
                    className={`mt-2 py-2 px-3 rounded-lg flex-row items-center ${isDark ? "bg-yellow-800/30" : "bg-yellow-100"
                      }`}
                    onPress={() => router.push("/pages/edit-profile")}
                  >
                    <AlertTriangle
                      size={18}
                      color={Colors.common.warning}
                      className="mr-2"
                    />
                    <Text
                      className={`text-sm font-medium ${isDark ? "text-yellow-300" : "text-yellow-700"
                        }`}
                    >
                      Add phone number for security
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <>
                <Text
                  className={`text-xl font-bold ${isDark ? "text-dark-text" : "text-light-text"
                    }`}
                >
                  Guest
                </Text>
                <Text
                  className={`text-sm ${isDark
                    ? "text-dark-secondary-text"
                    : "text-light-secondary-text"
                    }`}
                >
                  Please log in
                </Text>
              </>
            )}
          </View>

          <TouchableOpacity
            className="px-4 py-2 rounded-full bg-primary"
            onPress={() => router.push("/pages/edit-profile")}
          >
            <Text className="text-white font-semibold">Edit</Text>
          </TouchableOpacity>
        </View>

        {/* My Account Section */}
        <View className="mb-6">
          <Text
            className={`text-lg font-bold mx-4 mb-3 ${isDark ? "text-dark-text" : "text-light-text"
              }`}
          >
            My Account
          </Text>

          {renderMenuItem(
            <ShoppingBag size={24} color={Colors.primary} className="mr-4" />,
            "Orders",
            () => {
              router.push("/pages/OrderPage");
            }
          )}

          {renderMenuItem(
            <Heart size={24} color={Colors.primary} className="mr-4" />,
            "Wishlist",
            () => {
              router.push("/(tabs)/wishlist");
            }
          )}

          {renderMenuItem(
            <MapPin size={24} color={Colors.primary} className="mr-4" />,
            "Addresses",
            () => {
              router.push("/pages/addresses");
            }
          )}
        </View>

        {/* Settings Section */}
        <View className="mb-6">
          <Text
            className={`text-lg font-bold mx-4 mb-3 ${isDark ? "text-dark-text" : "text-light-text"
              }`}
          >
            Settings
          </Text>

          {renderMenuItem(
            <Bell size={24} color={Colors.primary} className="mr-4" />,
            "Notifications",
            () => router.push("/pages/notifications")
          )}
          {renderMenuItem(
            <HelpCircle size={24} color={Colors.primary} className="mr-4" />,
            "Help & Support",
            () => router.push("/pages/helpSupport")
          )}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          className={`flex-row items-center py-4 px-4 mx-4 mb-2 rounded-xl ${isDark ? "bg-dark-card" : "bg-light-card"}`}
          onPress={() => setShowLogoutConfirm(true)}
          disabled={isLoading}
        >
          <LogOut size={24} color={Colors.common.error} />
          <View className="ml-4">
            <Text
              className={`text-error font-semibold ${isDark ? "text-dark-text" : "text-light-text"}`}
            >
              {isLoading ? "Logging out..." : "Logout"}
            </Text>
          </View>
        </TouchableOpacity>

        {/* ConfirmDialog for logout confirmation */}
        <ConfirmDialog
          visible={showLogoutConfirm}
          title="Logout?"
          description="Are you sure you want to logout?"
          iconType="danger"
          confirmLabel="Logout"
          cancelLabel="Cancel"
          onConfirm={async () => {
            setShowLogoutConfirm(false);
            await handleLogout();
          }}
          onCancel={() => setShowLogoutConfirm(false)}
          loading={isLoading}
        />

        <View className="h-20" />
      </ScrollView>
    </View>
  );
}