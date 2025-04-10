import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { router } from "expo-router";
import { useTheme } from "../../context/ThemeContext";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import SearchBar from "../../components/ui/SearchBar";
import ImageCarousel from "../../components/home/ImageCarousel";
import CategoryCard from "../../components/home/CategoryCard";
import { ProductCard } from "../../components/home/ProductCard";
import { categories, products, carouselImages } from "../../data/mockData";
import { Category, Product } from "../../types";
import { useAuthStore } from "@/store/authStore";

export default function HomeScreen() {
  const { isDark } = useTheme();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { customer, token, checkAuth } = useAuthStore();

  useEffect(() => {
    if (token) {
      checkAuth(token, customer);
    } else {
      router.push("/(auth)/login");
    }
  }, [token, customer]);
  const newProducts = products.filter((product) => product.isNew);

  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: "/(tabs)/categories",
      params: { category: category.id },
    });
  };

  const handleProductPress = (product: Product) => {
    router.push({
      pathname: "/pages/[id]",
      params: { id: product.id },
    });
  };

  const handleNavigate = (screen: string) => {
    switch (screen) {
      case "home":
        router.push("/(tabs)");
        break;
      case "categories":
        router.push("/(tabs)/categories");
        break;
      case "cart":
        router.push("/(tabs)/cart");
        break;
      case "profile":
        router.push("/(tabs)/profile");
        break;
      default:
        break;
    }
  };

  return (
    <View
      className={`flex-1 ${
        isDark ? "bg-dark-background" : "bg-light-background"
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

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-3">
          <SearchBar
            className="w-full"
            placeholder="Search for furniture, decor, etc."
            onSearch={setSearchQuery}
          />
        </View>

        <View className="px-4 mb-6">
          <ImageCarousel images={carouselImages} />
        </View>

        <View className="mb-6">
          <View className="px-4 mb-4 flex-row justify-between items-center">
            <Text
              className={`text-lg font-bold ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Categories
            </Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/categories")}>
              <Text className="text-primary font-semibold">See All</Text>
            </TouchableOpacity>
          </View>

          <View className="px-4 flex-row flex-wrap justify-between">
            {categories.slice(0, 4).map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                onPress={handleCategoryPress}
              />
            ))}
          </View>
        </View>

        <View className="mb-6">
          <View className="px-4 mb-4 flex-row justify-between items-center">
            <Text
              className={`text-lg font-bold ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              New Arrivals
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/pages/new-arrivals")}
            >
              <Text className="text-primary font-semibold">See All</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={newProducts}
            renderItem={({ item }) => (
              <ProductCard product={item} onPress={handleProductPress} />
            )}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            className="pl-4 pr-2"
          />
        </View>

        <View className="mb-6">
          <View className="px-4 mb-4 flex-row justify-between items-center">
            <Text
              className={`text-lg font-bold ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Popular Products
            </Text>
            <TouchableOpacity onPress={() => router.push("/pages/popular")}>
              <Text className="text-primary font-semibold">See All</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={products.slice(3, 7)}
            renderItem={({ item }) => (
              <ProductCard product={item} onPress={handleProductPress} />
            )}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            className="pl-4 pr-2"
          />
        </View>

        <View className="h-20" />
      </ScrollView>
    </View>
  );
}
