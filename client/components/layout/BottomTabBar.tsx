import React from "react";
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

interface TabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
}
export const BottomTabBar: React.FC<TabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const { isDark } = useTheme();
  const { totalItems } = useCart();

  return (
    <View
      className={`flex-row border-t ${Platform.OS === "ios" ? "pb-6" : "pb-2"} 
    pt-2 ${
      isDark
        ? "bg-dark-card border-t-dark-border"
        : "bg-light-card border-t-light-border"
    }`}
    >
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel || options.title || route.name;

        const isFocused = state.index === index;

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

        const getIcon = () => {
          const color = isFocused
            ? Colors.primary
            : isDark
            ? Colors.dark.secondaryText
            : Colors.light.secondaryText;
          const size = 24;

          switch (route.name) {
            case "index":
              return <HomeIcon size={size} color={color} />;
            case "categories":
              return <LayoutGrid size={size} color={color} />;
            case "wishlist":
              return <Heart size={size} color={color} />;
            case "cart":
              return (
                <View className="relative">
                  <ShoppingCart size={size} color={color} />
                  {totalItems > 0 && (
                    <View className="absolute -top-1 -right-2">
                      <Badge
                        className="min-w-[22px] min-h-[22px] border-2 text-xs font-bold"
                        style={{
                          borderColor: isDark
                            ? Colors.dark.card
                            : Colors.light.card,
                          shadowColor: isDark
                            ? Colors.dark.text
                            : Colors.light.text,
                          shadowOpacity: 0.2,
                          shadowRadius: 3,
                          shadowOffset: { width: 0, height: 2 },
                        }}
                        label={totalItems > 9 ? "9+" : totalItems.toString()}
                        variant="primary"
                        size="small"
                        labelStyle={{
                          color: Colors.light.text,
                          marginTop: Platform.OS === "android" ? 1 : 0,
                        }}
                      />
                    </View>
                  )}
                </View>
              );
            case "profile":
              return <User size={size} color={color} />;
            default:
              return <HomeIcon size={size} color={color} />;
          }
        };
        return (
          <TouchableOpacity
            key={index}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={onPress}
            className="flex-1 items-center justify-center"
          >
            {getIcon()}
            <Text
              className={`text-sm mt-1 font-medium ${
                isFocused
                  ? "text-primary"
                  : isDark
                  ? "text-dark-secondary-text"
                  : "text-light-secondary-text"
              } ${isFocused ? "opacity-100" : "opacity-80"}`}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
