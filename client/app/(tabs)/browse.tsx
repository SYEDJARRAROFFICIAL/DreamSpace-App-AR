import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
  RefreshControl,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft, X, Filter } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import SearchBar from "../../components/ui/SearchBar";
import { ProductCard } from "../../components/home/ProductCard";
import { Product } from "../../types";
import { Category } from "@/store/categoryStore";
import clsx from "clsx";
import { useProductStore } from "@/store/productStore";
import { useCategoryStore } from "@/store/categoryStore";
import DreamSpaceLoadingState from "@/components/ui/LoadingState";

export default function CategoriesScreen(): React.ReactElement {
  const { isDark } = useTheme();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const { products } = useProductStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(products);
  const [isLoading, setIsLoading] = useState(false);
  const [sortOption, setSortOption] = useState<
    "default" | "price_asc" | "price_desc" | "rating"
  >("default");
  const [showSortOptions, setShowSortOptions] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 300000]);
  const [showFilters, setShowFilters] = useState(false);
  const { categories, fetchCategories, isLoading: catsLoading } = useCategoryStore();
  const params = useLocalSearchParams();
  const searchParam = params.search as string;
  const { category: categoryParam } = useLocalSearchParams();

  // For filter panel inputs
  const [minInput, setMinInput] = useState("");
  const [maxInput, setMaxInput] = useState("");

  // Refresh handler
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchCategories(),
      ]);
    } catch (error) {
      console.error("Error refreshing data:", error);
    } finally {
      setRefreshing(false);
    }
  }, [fetchCategories]);

  // Initialize inputs when filter panel opens
  useEffect(() => {
    if (showFilters) {
      setMinInput(priceRange[0] === 0 ? "" : priceRange[0].toString());
      setMaxInput(priceRange[1] === 300000 ? "" : priceRange[1].toString());
    }
  }, [showFilters]);

  // Fetch categories
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Set selectedCategory based on categoryParam
  useEffect(() => {
    if (categoryParam) {
      const catId = Array.isArray(categoryParam) ? categoryParam[0] : categoryParam;
      setSelectedCategory(catId);
    }
  }, [categoryParam]);

  // Filter and sort products when dependencies change
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      filterAndSortProducts();
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [selectedCategory, searchQuery, sortOption, priceRange, products]);

  const filterAndSortProducts = () => {
    let filtered = products;

    // Filter by category using id
    if (selectedCategory) {
      filtered = filtered.filter((product) =>
        product.categories?.includes(selectedCategory)
      );

    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)
      );
    }

    // Filter by price range
    filtered = filtered.filter(
      (product) => product.price >= priceRange[0] && product.price <= priceRange[1]
    );

    // Sort products
    switch (sortOption) {
      case "price_asc":
        filtered = [...filtered].sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        filtered = [...filtered].sort((a, b) => b.price - a.price);
        break;
      default:
        break;
    }

    setFilteredProducts(filtered);
  };

  const handleCategoryPress = (category: Category) => {
    setSelectedCategory((prev) => (prev === category.id ? null : category.id));
    setShowFilters(false);
  };

  const handleProductPress = (product: Product) => {
    router.push({
      params: { id: product._id },
      pathname: "/pages/[id]",
    });
  };

  const handleNavigate = (screen: string) => {
    switch (screen) {
      case "home":
        router.push("/(tabs)");
        break;
      case "categories":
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

  if (catsLoading) {
    return <DreamSpaceLoadingState />;
  } else if (!categories.length) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text
          className={clsx(
            "text-xl font-bold",
            isDark ? "text-dark-text" : "text-light-text"
          )}
        >
          No Categories Available
        </Text>
      </View>
    );
  }

  const handleSearch = (text: string) => {
    setSearchQuery(text);
  };

  const handleClearFilters = () => {
    setSelectedCategory(null);
    setSearchQuery("");
    setSortOption("default");
    setPriceRange([0, 300000]);
    setShowFilters(false);
    setShowSortOptions(false);
  };

  // Apply price filters from inputs
  const applyPriceFilters = () => {
    const min = minInput ? parseInt(minInput, 10) : 0;
    const max = maxInput ? parseInt(maxInput, 10) : 300000;

    if (!isNaN(min) && !isNaN(max)) {
      setPriceRange([
        minInput ? Math.max(0, min) : 0,
        maxInput ? Math.max(0, max) : 300000
      ]);
    }
  };

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <TouchableOpacity
      className={clsx(
        "px-4 py-2 rounded-full mr-3 border",
        selectedCategory === item.id ? "border-primary" : "border-transparent",
        isDark ? "bg-dark-card" : "bg-light-card"
      )}
      onPress={() => handleCategoryPress(item)}
    >
      <Text
        className={clsx(
          "font-medium",
          selectedCategory === item.id ? "text-primary font-semibold" : "",
          isDark ? "text-dark-text" : "text-light-text"
        )}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderSortOptions = () => (
    <View
      className={clsx(
        "absolute top-36 right-4 w-48 rounded-xl p-3 z-10",
        isDark ? "bg-dark-card" : "bg-light-card"
      )}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
      }}
    >
      <Text
        className={clsx(
          "text-base font-semibold mb-3",
          isDark ? "text-dark-text" : "text-light-text"
        )}
      >
        Sort By
      </Text>
      {["default", "price_asc", "price_desc", "rating"].map((option) => (
        <TouchableOpacity
          key={option}
          className={clsx("py-2 rounded-lg", sortOption === option && "bg-primary/10")}
          onPress={() => {
            setSortOption(option as any);
            setShowSortOptions(false);
          }}
        >
          <Text
            className={clsx(
              "text-sm",
              sortOption === option ? "text-primary font-semibold" : "",
              isDark ? "text-dark-text" : "text-light-text"
            )}
          >
            {option === "price_asc" && "Price: Low to High"}
            {option === "price_desc" && "Price: High to Low"}
            {option === "rating" && "Highest Rated"}
            {option === "default" && "Default"}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderFilterPanel = () => (
    <View
      className={clsx(
        "absolute top-36 left-4 right-4 rounded-xl p-4 z-10",
        isDark ? "bg-dark-card" : "bg-light-card"
      )}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
      }}
    >
      <View className="flex-row justify-between items-center mb-4">
        <Text
          className={clsx(
            "text-lg font-bold",
            isDark ? "text-dark-text" : "text-light-text"
          )}
        >
          Filters
        </Text>
        <TouchableOpacity onPress={() => setShowFilters(false)}>
          <X size={24} color={isDark ? Colors.dark.text : Colors.light.text} />
        </TouchableOpacity>
      </View>
      <Text
        className={clsx(
          "text-base font-semibold mb-3",
          isDark ? "text-dark-text" : "text-light-text"
        )}
      >
        Price Range
      </Text>
      <View className="flex-row items-center mb-4">
        <View
          className={clsx(
            "flex-row items-center flex-1 px-3 py-2 rounded-lg mr-2",
            isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground"
          )}
        >
          <Text
            className={
              isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
            }
          >
            Rs.
          </Text>
          <TextInput
            className={clsx(
              "flex-1 ml-1",
              isDark ? "text-dark-text" : "text-light-text"
            )}
            value={minInput}
            onChangeText={setMinInput}
            keyboardType="numeric"
            placeholder="Min"
            placeholderTextColor={
              isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
            }
          />
        </View>
        <Text
          className={clsx(
            "mx-2",
            isDark ? "text-dark-text" : "text-light-text"
          )}
        >
          to
        </Text>
        <View
          className={clsx(
            "flex-row items-center flex-1 px-3 py-2 rounded-lg",
            isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground"
          )}
        >
          <Text
            className={
              isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
            }
          >
            Rs.
          </Text>
          <TextInput
            className={clsx(
              "flex-1 ml-1",
              isDark ? "text-dark-text" : "text-light-text"
            )}
            value={maxInput}
            onChangeText={setMaxInput}
            keyboardType="numeric"
            placeholder="Max"
            placeholderTextColor={
              isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
            }
          />
        </View>
      </View>
      <Text
        className={clsx(
          "text-base font-semibold mb-3 mt-4",
          isDark ? "text-dark-text" : "text-light-text"
        )}
      >
        Categories
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="py-2"
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            className={clsx(
              "px-4 py-2 rounded-full mr-3 border",
              selectedCategory === category.id
                ? "border-primary"
                : "border-transparent",
              isDark ? "bg-dark-input-bg" : "bg-light-input-bg"
            )}
            onPress={() => handleCategoryPress(category)}
          >
            <Text
              className={clsx(
                selectedCategory === category.id
                  ? "text-primary font-semibold"
                  : "",
                isDark ? "text-dark-text" : "text-light-text"
              )}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <View className="flex-row mt-6">
        <TouchableOpacity
          className={clsx(
            "flex-1 items-center py-3 rounded-lg mr-2 border",
            isDark ? "border-dark-border" : "border-light-border"
          )}
          onPress={handleClearFilters}
        >
          <Text className={isDark ? "text-dark-text" : "text-light-text"}>
            Clear All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 items-center py-3 rounded-lg bg-primary"
          onPress={() => {
            applyPriceFilters();
            setShowFilters(false);
          }}
        >
          <Text className="text-white">Apply Filters</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View
      className={clsx(
        "flex-1",
        isDark ? "bg-dark-background" : "bg-light-background"
      )}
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
      <View className="flex-1">
        <View className="px-4 py-3">
          <SearchBar
            placeholder="Search categories and products"
            onSearch={handleSearch}
            value={searchQuery}
          />
        </View>
        <View className="flex-row justify-between items-center px-4 mb-2">
          <Text
            className={clsx(
              "text-2xl font-bold",
              isDark ? "text-dark-text" : "text-light-text"
            )}
          >
            Browse Products
          </Text>
          <View className="flex-row items-center">
            <TouchableOpacity
              className={clsx(
                "flex-row items-center px-3 py-2 rounded-lg mr-2",
                isDark ? "bg-dark-card" : "bg-light-card"
              )}
              onPress={() => {
                setShowSortOptions(!showSortOptions);
                setShowFilters(false);
              }}
            >
              <Text className={isDark ? "text-dark-text" : "text-light-text"}>
                Sort
              </Text>
              <ChevronLeft
                size={16}
                color={isDark ? Colors.dark.text : Colors.light.text}
                style={{
                  transform: [{ rotate: showSortOptions ? "90deg" : "-90deg" }],
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              className={clsx(
                "flex-row items-center px-3 py-2 rounded-lg",
                isDark ? "bg-dark-card" : "bg-light-card"
              )}
              onPress={() => {
                setShowFilters(!showFilters);
                setShowSortOptions(false);
              }}
            >
              <Filter
                size={16}
                color={isDark ? Colors.dark.text : Colors.light.text}
              />
              <Text
                className={clsx(
                  "ml-1",
                  isDark ? "text-dark-text" : "text-light-text"
                )}
              >
                Filter
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        {showSortOptions && renderSortOptions()}
        {showFilters && renderFilterPanel()}
        <View className="flex-row items-center px-4 my-1">
          <FlatList
            data={categories}
            renderItem={renderCategoryItem}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            className="py-2 px-4"
          />
        </View>
        <View className="flex-1 mt-2">
          {selectedCategory ? (
            <View className="flex-row items-center px-4 mb-4">
              <TouchableOpacity
                className="mr-2"
                onPress={() => setSelectedCategory(null)}
              >
                <ChevronLeft
                  size={20}
                  color={isDark ? Colors.dark.text : Colors.light.text}
                />
              </TouchableOpacity>
              <Text
                className={clsx(
                  "text-xl font-bold",
                  isDark ? "text-dark-text" : "text-light-text"
                )}
              >
                {categories.find((c) => c.id === selectedCategory)?.name ||
                  "Category"}
              </Text>
            </View>
          ) : (
            <Text
              className={clsx(
                "text-xl font-bold px-4 mb-4",
                isDark ? "text-dark-text" : "text-light-text"
              )}
            >
              {searchQuery ? "Search Results" : "All Products"}
            </Text>
          )}
          {isLoading ? (
            <View className="flex-1 justify-center items-center py-8">
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text
                className={clsx(
                  "mt-4",
                  isDark ? "text-dark-text" : "text-light-text"
                )}
              >
                Loading Products...
              </Text>
            </View>
          ) : filteredProducts.length > 0 ? (
            <FlatList
              data={filteredProducts}
              renderItem={({ item }) => (
                <View className="w-1/2 p-1 justify-center items-center">
                  <ProductCard
                    product={item}
                    onPress={handleProductPress}
                    className="flex-1"
                  />
                </View>
              )}
              keyExtractor={(item, index) => item._id || index.toString()}
              numColumns={2}
              contentContainerClassName="pb-16 px-1"
              columnWrapperStyle={{ marginHorizontal: 4 }}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={<View className="h-2" />}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={isDark ? Colors.primary : Colors.primary}
                  colors={[isDark ? Colors.primary : Colors.primary]}
                />
              }
            />
          ) : (
            <View className="flex-1 justify-center items-center px-4 py-8">
              <Text
                className={clsx(
                  "text-xl font-bold text-center mb-2",
                  isDark ? "text-dark-text" : "text-light-text"
                )}
              >
                🕵️‍♂️ No Products Found
              </Text>
              <Text
                className={clsx(
                  "text-center mb-6 px-4",
                  isDark
                    ? "text-dark-secondary-text"
                    : "text-light-secondary-text"
                )}
              >
                Try adjusting your search terms or filters
              </Text>
              <TouchableOpacity
                className="px-8 py-4 rounded-full bg-primary"
                style={{
                  shadowColor: Colors.primary,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.3,
                  shadowRadius: 4,
                  elevation: 4,
                }}
                onPress={handleClearFilters}
              >
                <Text className="text-white font-bold text-base">
                  Reset Filters
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}