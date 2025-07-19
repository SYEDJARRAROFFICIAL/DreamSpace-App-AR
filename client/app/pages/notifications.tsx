import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ChevronLeft, BellOff, CheckCircle } from "lucide-react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";
import { MOCK_NOTIFICATIONS } from "../../data/mockData";
import Colors from "@/constants/Colors";

export default function NotificationsScreen() {
  const { isDark } = useTheme();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleBack = () => router.back();
  const clearAllNotifications = () => setNotifications([]);
  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const onRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setNotifications(MOCK_NOTIFICATIONS);
      setIsRefreshing(false);
    }, 1000);
  };

  const NotificationEmptyState = () => (
    <View className="flex-1 items-center justify-center py-20 px-4">
      <BellOff
        size={48}
        color={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
      />
      <Text
        className={`text-lg mt-4 text-center ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
          }`}
      >
        No new notifications
      </Text>
    </View>
  );

  const renderNotification = ({
    item,
    index,
  }: {
    item: (typeof notifications)[0];
    index: number;
  }) => (
    <Animated.View
      entering={FadeInDown.delay(index * 50)}
      className={`flex-row p-4 rounded-xl mb-2 ${isDark ? "bg-dark-card" : "bg-light-card"
        } ${item.read ? "opacity-80" : "opacity-100"}`}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
      }}
    >
      <View
        className="w-12 h-12 rounded-full items-center justify-center mr-4"
        style={{ backgroundColor: `${item.color}15` }}
      >
        <item.icon size={24} color={item.color} />
      </View>

      <View className="flex-1">
        <View className="flex-row items-center justify-between mb-1">
          <Text
            className={`text-base font-semibold ${isDark ? "text-dark-text" : "text-light-text"
              }`}
          >
            {item.title}
          </Text>
          {!item.read && (
            <TouchableOpacity
              onPress={() => markAsRead(item.id)}
              activeOpacity={0.7}
              accessibilityLabel="Mark as read"
            >
              <Animated.View entering={ZoomIn}>
                <CheckCircle
                  size={20}
                  color={
                    isDark
                      ? Colors.dark.secondaryText
                      : Colors.light.secondaryText
                  }
                />
              </Animated.View>
            </TouchableOpacity>
          )}
        </View>

        <Text
          className={`text-sm mb-1 leading-5 ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
            }`}
        >
          {item.message}
        </Text>

        <Text
          className={`text-xs ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
            }`}
        >
          {item.time}
        </Text>
      </View>
    </Animated.View>
  );

  return (
    <SafeAreaView
      className={`flex-1 mt-[-40px] ${isDark ? "bg-dark-background" : "bg-light-background"
        }`}
    >
      <View className="flex-1">
        <View className="flex-row justify-between items-center px-4 py-4 border-b border-neutral-300 dark:border-neutral-700">
          <TouchableOpacity
            onPress={handleBack}
            className="p-2"
            accessibilityLabel="Go back"
          >
            <ChevronLeft
              size={24}
              color={isDark ? Colors.dark.text : Colors.light.text}
            />
          </TouchableOpacity>

          <Text
            className={`text-xl font-bold ${isDark ? "text-dark-text" : "text-light-text"
              }`}
          >
            Notifications
          </Text>

          <TouchableOpacity
            onPress={clearAllNotifications}
            disabled={notifications.length === 0}
            accessibilityLabel="Clear all notifications"
          >
            <Text
              className={`text-sm font-semibold ${notifications.length === 0 ? "opacity-50" : ""
                } ${isDark ? "text-primary" : "text-primary"}`}
            >
              Clear All
            </Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={notifications}
          renderItem={renderNotification}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          ListEmptyComponent={<NotificationEmptyState />}
          ItemSeparatorComponent={() => (
            <View className="h-[0.5px] bg-neutral-200 dark:bg-neutral-700 mx-4" />
          )}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              tintColor={isDark ? Colors.dark.text : Colors.light.text}
            />
          }
        />
      </View>
    </SafeAreaView>
  );
}
