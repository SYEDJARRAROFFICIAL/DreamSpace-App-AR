import { useFocusEffect } from '@react-navigation/native';
import React, { useEffect, useState, useCallback, useRef } from "react";
import { View, Text, ScrollView, TouchableOpacity, FlatList, RefreshControl } from "react-native";
import { router } from "expo-router";
import { useTheme } from "../../context/ThemeContext";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
// import SearchBar from "../../components/ui/SearchBar";
import ImageCarousel from "../../components/home/ImageCarousel";
import CategoryCard from "../../components/home/CategoryCard";
import { ProductCard } from "../../components/home/ProductCard";
// import { categories, products, carouselImages } from "../../data/mockData";
import { Category, Product } from "../../types";
import { useProductStore } from "@/store/productStore";
import { useCart } from '@/context/CartContext';
import { useCategoryStore } from "@/store/categoryStore";
import CategoryCardSkeleton from '@/components/skeletons/CategoryCardSkeleton';
import Colors from '@/constants/Colors';
import Button from '@/components/ui/Button';

export default function HomeScreen() {
  const { isDark } = useTheme();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  // const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const { products, fetchProducts, isLoading, error } = useProductStore();
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const { fetchCart } = useCart();
  const hasFetchedRef = useRef(false);
  const { categories, fetchCategories, isLoading: catsLoading } = useCategoryStore();

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const initialize = async () => {
      try {
        await fetchProducts();
        // console.log("Products fetched successfully:", products);
      } catch (error) {
        console.error("Error fetching new products:", error);
      }
    };
    initialize();
  }, [fetchProducts]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchProducts(),
        fetchCategories(),
        fetchCart()
      ]);
    } catch (error) {
      console.error("Error refreshing data:", error);
    } finally {
      setRefreshing(false);
    }
  }, [fetchProducts, fetchCategories, fetchCart]);

  const carouselProducts = products.filter((product) => product.isCarousel);
  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: "/(tabs)/browse",
      params: { category: category.id },
    });
  };

  const handleProductPress = (product: Product) => {
    // console.log("Product pressed:", product);

    router.push({
      params: { id: product._id },
      pathname: "/pages/[id]",
    });
  };

  // Add this effect to fetch cart when homepage loads
  useFocusEffect(
    useCallback(() => {
      if (!hasFetchedRef.current) {
        fetchCart().catch((error) => {
          console.error("Failed to fetch cart on homepage:", error);
        });
        hasFetchedRef.current = true;
      }
    }, [fetchCart])
  );

  const handleNavigate = (screen: string) => {
    switch (screen) {
      case "home":
        router.push("/(tabs)");
        break;
      case "browse":
        router.push("/(tabs)/browse");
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
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={isDark ? Colors.primary : Colors.primaryLight}
            colors={[isDark ? Colors.primary : Colors.primaryLight]}
          />
        }
      >
        {/* <View className="px-4 py-3">
          <SearchBar
            className="w-full"
            placeholder="Search for furniture, decor, etc."
            onSearch={setSearchQuery}
          />
        </View> */}

        <View className="px-4 mb-6">
          <ImageCarousel autoPlay={true} interval={3500} products={carouselProducts} />
        </View>


        <View className="mb-6">
          <View className="px-4 mb-4 flex-row justify-between items-center">
            <Text
              className={`text-lg font-bold ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Categories
            </Text>
            <TouchableOpacity onPress={() => router.push("/pages/all-categories")}>
              <Text className="text-primary font-semibold">See All</Text>
            </TouchableOpacity>
          </View>

          <View className="px-4 flex-row flex-wrap justify-between">
            {catsLoading ? (
              [...Array(4)].map((_, index) => (
                <CategoryCardSkeleton key={`skeleton-${index}`} />
              ))
            ) : (
              categories.slice(0, 4).map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onPress={handleCategoryPress}
                />

              ))
            )}
          </View>
        </View>

        <Button
          title="Test AR Experience"
          onPress={() => router.replace("/artest")}
          className="w-full"
          variant="primary"
        />

        <View className="mb-6">
          <View className="px-4 mb-4 flex-row justify-between items-center">
            <Text
              className={`text-lg font-bold ${isDark ? "text-dark-text" : "text-light-text"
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
            data={products.filter((p) => p.isRecent === true)}
            renderItem={({ item }) => (
              <ProductCard product={item} onPress={handleProductPress} loading={isLoading} />
            )}
            keyExtractor={(item) => item._id}
            horizontal
            showsHorizontalScrollIndicator={false}
            className="pl-4 pr-2"
          />
        </View>

        <View className="mb-6">
          <View className="px-4 mb-4 flex-row justify-between items-center">
            <Text
              className={`text-lg font-bold ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Popular Products
            </Text>
            <TouchableOpacity onPress={() => router.push("/pages/popular")}>
              <Text className="text-primary font-semibold">See All</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={products.filter((p) => p.isFeatured === true)}
            renderItem={({ item }) => (
              <ProductCard product={item} onPress={handleProductPress} loading={isLoading} />
            )}
            keyExtractor={(item) => item._id}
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
