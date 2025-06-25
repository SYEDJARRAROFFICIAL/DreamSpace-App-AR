import React from "react";
import { View, Text, FlatList, TouchableOpacity, Platform } from "react-native";
import { router } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { ProductCard } from "../../components/home/ProductCard";
import { products } from "../../data/mockData";
import Colors from "@/constants/Colors";

export default function NewArrivalsScreen() {
  const { isDark } = useTheme();
  const newProducts = products.filter((product) => product?.isRecent);

  const handleProductPress = (productId: string) => {
    router.push({
      pathname: "/pages/[id]",
      params: { id: productId },
    });
  };

  return (
    <View
      className={`flex-1 ${
        isDark ? "bg-dark-background" : "bg-light-background"
      }`}
    >
      {/* Header */}
      <View
        className={`flex-row items-center px-4 pb-4 ${
          Platform.OS === "web" ? "pt-6" : "pt-12"
        }`}
      >
        <TouchableOpacity
          className={`w-10 h-10 rounded-full items-center justify-center mr-4 ${
            isDark ? "bg-dark-card" : "bg-light-card"
          }`}
          onPress={() => router.back()}
        >
          <ChevronLeft
            size={24}
            color={isDark ? Colors.dark.text : Colors.light.text}
          />
        </TouchableOpacity>
        <Text
          className={`text-2xl font-bold ${
            isDark ? "text-dark-text" : "text-light-text"
          }`}
        >
          New Arrivals
        </Text>
      </View>

      {/* Product Grid */}
      <FlatList
        data={newProducts}
        renderItem={({ item }) => (
          <View className="w-1/2 p-2">
            <ProductCard
              product={item}
              onPress={() => handleProductPress(item.id)}
            />
          </View>
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
