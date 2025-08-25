import React, { useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, Platform, ActivityIndicator, Dimensions } from "react-native";
import { router } from "expo-router";
import { ChevronLeft, RefreshCw, AlertCircle, Box } from "lucide-react-native";
import { useTheme } from "@/context/ThemeContext";
import { ProductCard } from "@/components/home/ProductCard";
import Colors from "@/constants/Colors";
import { useProductStore } from "@/store/productStore";
import Animated, {
    FadeIn,
    FadeInDown,
    Layout,
    LightSpeedInLeft,
    LightSpeedInRight
} from "react-native-reanimated";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;

// Enhanced Skeleton component with smooth fade animation
const ProductCardSkeleton = ({ isDark, index }: { isDark: boolean; index: number }) => {
    const bgColor = isDark ? Colors.dark.skeleton : Colors.light.skeleton;

    return (
        <Animated.View
            entering={FadeInDown.delay(index * 80).duration(400)}
            className="mb-4 rounded-xl overflow-hidden"
            style={{ width: CARD_WIDTH }}
        >
            <View
                className="aspect-square rounded-xl"
                style={{ backgroundColor: bgColor }}
            />
            <View className="p-3">
                <View className={`h-5 rounded-full mb-2`} style={{ backgroundColor: bgColor }} />
                <View className="flex-row justify-between items-center mb-3">
                    <View className={`w-10 h-4 rounded-full`} style={{ backgroundColor: bgColor }} />
                    <View className={`w-16 h-5 rounded-full`} style={{ backgroundColor: bgColor }} />
                </View>
                <View className={`w-full h-10 rounded-full`} style={{ backgroundColor: bgColor }} />
            </View>
        </Animated.View>
    );
};

export default function ARProductsScreen() {
    const { isDark } = useTheme();
    const { products, fetchProducts, isLoading, error } = useProductStore();
    const [refreshing, setRefreshing] = React.useState(false);

    useEffect(() => {
        const initialize = async () => {
            try {
                await fetchProducts();
            } catch (error) {
                console.error("Error fetching AR products:", error);
            }
        };
        initialize();
    }, [fetchProducts]);

    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            await fetchProducts();
        } catch (error) {
            console.error("Error refreshing products:", error);
        } finally {
            setRefreshing(false);
        }
    };

    const handleProductPress = (productId: string) => {
        router.push({
            pathname: "/pages/[id]",
            params: { id: productId },
        });
    };

    const arProducts = products.filter(product => product.isAR === true);

    // Debug logging
    console.log("AR Products - Total products:", products.length);
    console.log("AR Products - AR products found:", arProducts.length);
    console.log("AR Products - AR products with models:", arProducts.filter(p => p.model3d?.url).length);
    console.log("AR Products - Sample product model data:", arProducts[0]?.model3d);
    const showSkeletons = isLoading && !refreshing;
    const showProducts = !isLoading && !refreshing && !error && arProducts.length > 0;
    const showError = error && !isLoading && !refreshing;
    const showEmptyState = !isLoading && !refreshing && arProducts.length === 0;

    return (
        <Animated.View
            className={`flex-1 ${isDark ? "bg-dark-background" : "bg-light-background"}`}
        >
            {/* Enhanced Header */}
            <Animated.View
                className={`
          flex-row items-center px-4 pb-4
          ${Platform.OS === "web" ? "pt-6" : "pt-12"}
        `}
                style={{
                    backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
                    shadowColor: isDark ? "#000" : "#888",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 6,
                    elevation: 4,
                }}
            >
                <Animated.View entering={FadeInDown.delay(100)}>
                    <TouchableOpacity
                        className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${isDark ? "bg-dark-card" : "bg-light-card"
                            }`}
                        onPress={() => router.back()}
                        style={{
                            shadowColor: isDark ? "#000" : "#888",
                            shadowOffset: { width: 0, height: 1 },
                            shadowOpacity: 0.1,
                            shadowRadius: 2,
                            elevation: 2,
                        }}
                    >
                        <ChevronLeft
                            size={24}
                            color={isDark ? Colors.dark.text : Colors.light.text}
                            strokeWidth={2.5}
                        />
                    </TouchableOpacity>
                </Animated.View>

                <Animated.View
                    entering={FadeInDown.delay(150)}
                    className="flex-1"
                >
                    <Text
                        className={`text-2xl font-bold ${isDark ? "text-dark-text" : "text-light-text"
                            }`}
                    >
                        AR Products
                    </Text>
                </Animated.View>

                <Animated.View entering={FadeInDown.delay(200)}>
                    <TouchableOpacity
                        onPress={handleRefresh}
                        className={`p-2 rounded-full ${refreshing ? "opacity-70" : "opacity-100"}`}
                        disabled={refreshing}
                    >
                        <RefreshCw
                            size={22}
                            color={isDark ? Colors.primary : Colors.primary}
                        />
                    </TouchableOpacity>
                </Animated.View>
            </Animated.View>

            {/* Content Area */}
            <View className="flex-1">
                {/* Skeleton loader */}
                {showSkeletons && (
                    <View className="flex-row flex-wrap justify-between px-4">
                        {[...Array(6)].map((_, index) => (
                            <ProductCardSkeleton key={`skeleton-${index}`} isDark={isDark} index={index} />
                        ))}
                    </View>
                )}

                {/* Error state */}
                {showError && (
                    <Animated.View
                        entering={FadeIn.duration(500)}
                        className="flex-1 justify-center items-center p-6"
                    >
                        <View className="items-center mb-6">
                            <AlertCircle
                                size={48}
                                color={isDark ? Colors.common.error : Colors.common.error}
                            />
                            <Text className={`text-lg text-center mt-4 ${isDark ? "text-dark-text" : "text-light-text"}`}>
                                Couldn't load AR products
                            </Text>
                            <Text className={`text-center mt-1 ${isDark ? "text-dark-muted" : "text-light-muted"}`}>
                                {error}
                            </Text>
                        </View>
                        <TouchableOpacity
                            className={`px-6 py-3 rounded-full flex-row items-center bg-primary`}
                            onPress={() => fetchProducts()}
                        >
                            <RefreshCw
                                size={18}
                                color="white"
                                className="mr-2"
                            />
                            <Text className="text-white font-medium">Try Again</Text>
                        </TouchableOpacity>
                    </Animated.View>
                )}

                {/* Empty state */}
                {showEmptyState && (
                    <Animated.View
                        entering={FadeIn.duration(500)}
                        className="flex-1 justify-center items-center p-6"
                    >
                        <View className="items-center mb-6">
                            <Box
                                size={48}
                                color={isDark ? Colors.primary : Colors.primary}
                            />
                            <Text className={`text-lg text-center mt-4 ${isDark ? "text-dark-text" : "text-light-text"}`}>
                                No AR products yet
                            </Text>
                            <Text className={`text-center mt-1 ${isDark ? "text-dark-muted" : "text-light-muted"}`}>
                                Check back soon for products you can view in your space
                            </Text>
                        </View>
                        <TouchableOpacity
                            className={`px-6 py-3 rounded-full flex-row items-center bg-primary`}
                            onPress={() => fetchProducts()}
                        >
                            <RefreshCw
                                size={18}
                                color="white"
                                className="mr-2"
                            />
                            <Text className="text-white font-medium">Refresh</Text>
                        </TouchableOpacity>
                    </Animated.View>
                )}

                {/* Product list */}
                {showProducts && (
                    <FlatList
                        data={arProducts}
                        renderItem={({ item, index }) => (
                            <Animated.View
                                entering={index % 2 === 0 ?
                                    LightSpeedInLeft.delay(index * 50).duration(500) :
                                    LightSpeedInRight.delay(index * 50).duration(500)}
                                layout={Layout.springify()}
                                className="w-1/2 p-2"
                            >
                                <ProductCard
                                    product={item}
                                    onPress={() => handleProductPress(item._id)}
                                />
                            </Animated.View>
                        )}
                        keyExtractor={(item) => item._id}
                        numColumns={2}
                        contentContainerStyle={{ paddingBottom: 20 }}
                        showsVerticalScrollIndicator={false}
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        ListHeaderComponent={
                            <Animated.View
                                entering={FadeInDown.duration(500)}
                                className="px-4 py-3 flex-row justify-between items-center"
                            >
                                <Text
                                    className={`text-sm ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}
                                >
                                    Showing {arProducts.length} products
                                </Text>
                                <Text
                                    className={`text-sm font-medium ${isDark ? "text-primary" : "text-primary"}`}
                                >
                                    View in Your Space
                                </Text>
                            </Animated.View>
                        }
                    />
                )}

                {/* Refresh overlay */}
                {refreshing && !showSkeletons && (
                    <Animated.View
                        entering={FadeIn.duration(300)}
                        className="absolute inset-0 bg-black/10 justify-center items-center"
                    >
                        <ActivityIndicator
                            size="large"
                            color={isDark ? Colors.primary : Colors.primary}
                        />
                    </Animated.View>
                )}
            </View>
        </Animated.View>
    );
} 