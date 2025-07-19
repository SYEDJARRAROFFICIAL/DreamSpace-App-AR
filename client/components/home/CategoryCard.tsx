import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { Category } from "../../types";
import clsx from "clsx";

interface CategoryCardProps {
  category: Category;
  onPress: (category: Category) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  onPress,
}) => {
  const { isDark } = useTheme();

  return (
    <TouchableOpacity
      className="w-[48%] h-[120px] rounded-xl mb-4 overflow-hidden relative"
      onPress={() => onPress(category)}
      activeOpacity={0.8}
      style={{
        backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
        shadowColor: isDark ? Colors.dark.text : Colors.light.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0.15 : 0.1,
        shadowRadius: isDark ? 6 : 8,
        elevation: 3,
      }}
    >
      <Image
        source={{ uri: category.image }}
        className="w-full h-full absolute"
        resizeMode="cover"
      />

      {/* Improved gradient overlay */}
      <View
        className="absolute inset-0"
        style={{
          backgroundColor: isDark
            ? "rgba(0,0,0,0.35)"
            : "rgba(0,0,0,0.1)",
        }}
      />

      {/* Text container with better readability */}
      <View className={`absolute bottom-0 left-0 right-0 p-2 ${isDark ? "bg-[rgba(0,0,0,0.6)]" : "bg-[rgba(255,255,255,.6)]"}`} >
        <Text
          className={`text-base font-bold px-2 ${isDark ? "text-dark-text" : "text-light-text"}`}
          numberOfLines={1}
          style={{
            textShadowColor: isDark ? "rgba(0, 0, 0, 0.5)" : "rgba(255, 255, 255, 0.5)",
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: 4,
          }}
        >
          {category.name}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default CategoryCard;