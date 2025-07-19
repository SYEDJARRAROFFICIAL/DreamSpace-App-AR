import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import FontAwesome from "react-native-vector-icons/FontAwesome";

type SocialAuthButtonProps = {
  provider: "google" | "facebook" | "apple";
  onPress: () => void;
  delay?: number;
};

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

export default function SocialAuthButton({
  provider,
  onPress,
  delay = 0,
}: SocialAuthButtonProps) {
  const getProviderStyles = () => {
    switch (provider) {
      case "google":
        return { bgColor: "bg-red-500", iconName: "google" };
      case "facebook":
        return { bgColor: "bg-blue-600", iconName: "facebook" };
      case "apple":
        return { bgColor: "bg-black", iconName: "apple" };
      default:
        return { bgColor: "bg-gray-600", iconName: "question" };
    }
  };

  const { bgColor, iconName } = getProviderStyles();

  return (
    <AnimatedTouchableOpacity
      className={`flex flex-row items-center w-full h-14 mb-4 rounded-lg ${bgColor} p-3`}
      onPress={onPress}
      entering={FadeIn.delay(delay).duration(500)}
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      {/* Icon */}
      <View className="w-8 h-8 bg-white rounded-full flex items-center justify-center mr-3">
        <FontAwesome name={iconName} size={20} color="black" />
      </View>

      {/* Text */}
      <Text className="text-white text-base font-medium flex-1 text-center">
        Continue with {provider.charAt(0).toUpperCase() + provider.slice(1)}
      </Text>
    </AnimatedTouchableOpacity>
  );
}
