import React from "react";
import {
  View,
  TouchableOpacity,
  TouchableOpacityProps,
  StyleProp,
  ViewStyle,
  Platform,
} from "react-native";
import { useTheme } from "../../context/ThemeContext";
import clsx from "clsx";
import { createPlatformShadow } from "@/utils/platformStyles";

interface CardProps extends TouchableOpacityProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  elevation?: number;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  onPress,
  elevation = 2,
  ...rest
}) => {
  const { isDark } = useTheme();

  const cardClasses = clsx(
    "rounded-xl p-4",
    isDark ? "bg-dark-card" : "bg-light-card"
  );

  const shadowStyle = createPlatformShadow({
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 6,
    elevation: elevation || 2,
  });

  if (onPress) {
    return (
      <TouchableOpacity
        className={cardClasses}
        style={[shadowStyle, style]}
        onPress={onPress}
        activeOpacity={0.9}
        {...rest}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View className={cardClasses} style={[shadowStyle, style]}>
      {children}
    </View>
  );
};

export default Card;
