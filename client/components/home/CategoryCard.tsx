import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { Category } from "../../types";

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
      className={`w-[48%] h-[120px] rounded-xl mb-4 overflow-hidden relative ${
        isDark ? "bg-dark-card" : "bg-light-card"
      }`}
      onPress={() => onPress(category)}
      activeOpacity={0.8}
    >
      <Image
        source={{ uri: category.image }}
        className="w-full h-full absolute"
      />
      <View className="absolute inset-0 bg-black/30" />
      <Text className="absolute bottom-3 left-3 text-white text-base font-semibold">
        {category.name}
      </Text>
    </TouchableOpacity>
  );
};

export default CategoryCard;
