import React, { useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity, ScrollView } from "react-native";
import { router } from "expo-router";
import {
  User,
  ShoppingBag,
  Heart,
  MapPin,
  CreditCard,
  Bell,
  HelpCircle,
  LogOut,
  AlertTriangle, // Added for warning icon
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import { useAuthStore } from "@/store/authStore";
import { useAddressStore } from "@/store/addressStore";

export default function ProfileScreen() {
  const { isDark } = useTheme();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const { logout, isLoading, userProfile, customer } = useAuthStore();

  useEffect(() => {
    userProfile().catch((error) => {
      console.error("Failed to fetch user profile:", error);
    });
  }, [userProfile]);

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
    router.push("/(auth)/login");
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

      <ScrollView className="flex-1">
        {/* Profile Header */}
        <View className="flex-row items-center px-4 py-6">
          <View
            className={`w-20 h-20 rounded-full items-center justify-center ${isDark ? "bg-dark-card" : "bg-light-card"
              }`}
          >
            {customer?.avatar ? (
              <Image
                source={{ uri: customer.avatar }}
                className="w-full h-full rounded-full"
                resizeMode="cover"
              />
            ) : (
              <User size={40} color={Colors.primary} />
            )}
          </View>

          <View className="flex-1 ml-4">
            {isLoading ? (
              <Text
                className={`text-xl font-bold ${isDark ? "text-dark-text" : "text-light-text"
                  }`}
              >
                Loading...
              </Text>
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
          className={`flex-row items-center py-4 px-4 mx-4 mb-2 rounded-xl ${isDark ? "bg-dark-card" : "bg-light-card"
            }`}
          onPress={handleLogout}
          disabled={isLoading}
        >
          <LogOut size={24} color={Colors.common.error} />
          <View className="ml-4">
            <Text
              className={`text-error font-semibold ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              {isLoading ? "Logging out..." : "Logout"}
            </Text>
          </View>
        </TouchableOpacity>

        <View className="h-20" />
      </ScrollView>
    </View>
  );
}