import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    FlatList,
    Image,
    Pressable,
    Alert,
    ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { Brain, Sparkles, ShoppingBag, TrendingUp } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import DreamSpaceLoadingState from "../../components/ui/LoadingState";
import api from "../../api/apiClient";
import { API_ENDPOINTS } from "../../config/api";
import { Product } from "../../types";
import * as SecureStore from "expo-secure-store";
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    interpolate,
} from "react-native-reanimated";

interface RecommendationScore {
    productId: string;
    score: number;
    sources: {
        wishlist: number;
        cart: number;
        orders: number;
    };
}

interface RecommendedProduct extends Product {
    recommendationScore: number;
    recommendationSources: {
        wishlist: number;
        cart: number;
        orders: number;
    };
}

export default function AIRecommendationsPage() {
    const { isDark } = useTheme();
    const { addToCart } = useCart();
    const { isInWishlist, toggleWishlist } = useWishlist();
    const [sidebarVisible, setSidebarVisible] = useState(false);
    const [recommendations, setRecommendations] = useState<RecommendedProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Animation values
    const sparkleAnim = useSharedValue(0);
    const brainAnim = useSharedValue(0);

    useEffect(() => {
        // Start animations
        sparkleAnim.value = withRepeat(
            withTiming(1, { duration: 2000 }),
            -1,
            true
        );
        brainAnim.value = withRepeat(
            withTiming(1, { duration: 3000 }),
            -1,
            true
        );

        fetchRecommendations();
    }, []);

    const sparkleStyle = useAnimatedStyle(() => ({
        opacity: interpolate(sparkleAnim.value, [0, 0.5, 1], [0.4, 1, 0.4]),
        transform: [
            {
                rotate: `${interpolate(sparkleAnim.value, [0, 1], [0, 360])}deg`,
            },
        ],
    }));

    const brainStyle = useAnimatedStyle(() => ({
        transform: [
            {
                scale: interpolate(brainAnim.value, [0, 0.5, 1], [1, 1.1, 1]),
            },
        ],
    }));

    const fetchRecommendations = async () => {
        try {
            setLoading(true);
            setError(null);

            const token = await SecureStore.getItemAsync("token");
            if (!token) {
                setError("Please log in to see recommendations");
                setLoading(false);
                return;
            }

            // Fetch global popularity data concurrently
            console.log("🔍 Fetching analytics data with token...");

            const [wishlistRes, cartRes, ordersRes] = await Promise.allSettled([
                fetchGlobalWishlistData(token),
                fetchGlobalCartData(token),
                fetchGlobalOrdersData(token),
            ]);

            console.log("📊 Analytics Results:", {
                wishlist: wishlistRes.status,
                cart: cartRes.status,
                orders: ordersRes.status
            });

            const wishlistData = wishlistRes.status === "fulfilled" ? wishlistRes.value : {};
            const cartData = cartRes.status === "fulfilled" ? cartRes.value : {};
            const orderData = ordersRes.status === "fulfilled" ? ordersRes.value : {};

            console.log("📈 Analytics Data Count:", {
                wishlistProducts: Object.keys(wishlistData).length,
                cartProducts: Object.keys(cartData).length,
                orderProducts: Object.keys(orderData).length
            });

            // Calculate global popularity scores
            const scores = calculateGlobalPopularityScores(wishlistData, cartData, orderData);

            console.log("🎯 Calculated scores:", scores.length, "products with scores");

            if (scores.length === 0) {
                console.log("⚠️ No analytics data found, recommendations will be empty");
                setRecommendations([]);
                setLoading(false);
                return;
            }

            // Fetch product details for top recommendations
            const topScores = scores.slice(0, 8); // Get top 8 recommendations
            const products = await fetchProductsByIds(topScores.map(s => s.productId));

            // Combine products with scores
            const recommendedProducts: RecommendedProduct[] = products.map(product => {
                const score = topScores.find(s => s.productId === product._id);
                return {
                    ...product,
                    recommendationScore: score?.score || 0,
                    recommendationSources: score?.sources || { wishlist: 0, cart: 0, orders: 0 },
                };
            }).sort((a, b) => b.recommendationScore - a.recommendationScore);

            setRecommendations(recommendedProducts);
        } catch (error) {
            console.error("Error fetching recommendations:", error);
            setError("Failed to load recommendations");
        } finally {
            setLoading(false);
        }
    };

    // NOTE: In a production app, these functions would fetch real analytics data
    // from your backend that tracks actual user interactions across the platform
    const fetchGlobalWishlistData = async (token: string): Promise<{ [productId: string]: number }> => {
        try {
            // Fetch real wishlist analytics from the backend
            const response = await api.get(API_ENDPOINTS.ANALYTICS.WISHLIST, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.data.success) {
                return response.data.data.counts || {};
            } else {
                console.warn("Failed to fetch wishlist analytics:", response.data.message);
                return {};
            }
        } catch (error) {
            console.warn("Failed to fetch global wishlist data:", error);
            return {};
        }
    };

    const fetchGlobalCartData = async (token: string): Promise<{ [productId: string]: number }> => {
        try {
            // Fetch real cart analytics from the backend
            const response = await api.get(API_ENDPOINTS.ANALYTICS.CART, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.data.success) {
                return response.data.data.counts || {};
            } else {
                console.warn("Failed to fetch cart analytics:", response.data.message);
                return {};
            }
        } catch (error) {
            console.warn("Failed to fetch global cart data:", error);
            return {};
        }
    };

    const fetchGlobalOrdersData = async (token: string): Promise<{ [productId: string]: number }> => {
        try {
            // Fetch real order analytics from the backend
            const response = await api.get(API_ENDPOINTS.ANALYTICS.ORDERS, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.data.success) {
                return response.data.data.counts || {};
            } else {
                console.warn("Failed to fetch order analytics:", response.data.message);
                return {};
            }
        } catch (error) {
            console.warn("Failed to fetch global orders data:", error);
            return {};
        }
    };

    const calculateGlobalPopularityScores = (
        wishlistData: { [productId: string]: number },
        cartData: { [productId: string]: number },
        orderData: { [productId: string]: number }
    ): RecommendationScore[] => {
        const scoreMap = new Map<string, RecommendationScore>();

        // Get all unique product IDs from all data sources
        const allProductIds = new Set([
            ...Object.keys(wishlistData),
            ...Object.keys(cartData),
            ...Object.keys(orderData),
        ]);

        // Calculate scores for each product based on global popularity
        allProductIds.forEach(productId => {
            const wishlistCount = wishlistData[productId] || 0;
            const cartCount = cartData[productId] || 0;
            const orderCount = orderData[productId] || 0;

            // Calculate weighted score: wishlist (+1 per user), cart (+2 per user), orders (+3 per user)
            const score = (wishlistCount * 1) + (cartCount * 2) + (orderCount * 3);

            if (score > 0) {
                scoreMap.set(productId, {
                    productId,
                    score,
                    sources: {
                        wishlist: wishlistCount,
                        cart: cartCount,
                        orders: orderCount,
                    },
                });
            }
        });

        return Array.from(scoreMap.values()).sort((a, b) => b.score - a.score);
    };

    const fetchProductsByIds = async (productIds: string[]): Promise<Product[]> => {
        if (productIds.length === 0) return [];

        try {
            // Fetch products using the existing products endpoint
            const response = await api.get(`${API_ENDPOINTS.PRODUCTS.BASE}?limit=50`);
            const allProducts = response.data.products || [];

            // Filter products by IDs
            return allProducts.filter((product: Product) =>
                productIds.includes(product._id)
            );
        } catch (error) {
            console.error("Error fetching products:", error);
            return [];
        }
    };

    const handleNavigate = (screen: string) => {
        const routes = {
            home: "/(tabs)",
            categories: "/(tabs)/browse",
            cart: "/(tabs)/cart",
            profile: "/(tabs)/profile",
        };
        router.push((routes[screen as keyof typeof routes] || "/(tabs)") as any);
    };

    const handleProductPress = (productId: string) => {
        router.push({
            pathname: "/pages/[id]",
            params: { id: productId },
        });
    };

    const handleAddToCart = async (product: Product) => {
        try {
            await addToCart(product, 1);
            Alert.alert("Success", `${product.name} added to cart!`);
        } catch (error) {
            Alert.alert("Error", "Failed to add item to cart");
        }
    };

    const handleToggleWishlist = (product: Product) => {
        toggleWishlist(product);
    };

    const renderRecommendationBadge = (sources: RecommendedProduct['recommendationSources']) => {
        const badges = [];
        if (sources.wishlist > 0) badges.push({ text: `${sources.wishlist} Wishlisted`, color: Colors.common.error });
        if (sources.cart > 0) badges.push({ text: `${sources.cart} In Carts`, color: Colors.primary });
        if (sources.orders > 0) badges.push({ text: `${sources.orders} Sold`, color: Colors.common.success });

        if (badges.length === 0) return null;

        return (
            <View className="flex-row flex-wrap gap-1 mt-1">
                {badges.slice(0, 2).map((badge, index) => (
                    <View
                        key={index}
                        className="px-2 py-1 rounded-full"
                        style={{ backgroundColor: badge.color + "20" }}
                    >
                        <Text
                            className="text-xs font-medium"
                            style={{ color: badge.color }}
                        >
                            {badge.text}
                        </Text>
                    </View>
                ))}
            </View>
        );
    };

    const renderProductItem = ({ item }: { item: RecommendedProduct }) => (
        <View style={{ width: '48%' }}>
            <Pressable
                onPress={() => handleProductPress(item._id)}
                className="rounded-xl p-3 mb-4 shadow-sm"
                style={({ pressed }) => ({
                    backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
                    opacity: pressed ? 0.9 : 1
                })}
            >
                <View className="relative">
                    <Image
                        source={{
                            uri: item.images?.[0]?.url || "https://via.placeholder.com/300x300",
                        }}
                        className="w-full h-32 rounded-lg"
                        resizeMode="cover"
                    />

                    {/* AI Badge */}
                    <View
                        className="absolute top-2 left-2 px-2 py-1 rounded-full flex-row items-center"
                        style={{ backgroundColor: '#8B5CF6' }}
                    >
                        <Animated.View style={brainStyle}>
                            <Brain size={10} color="white" />
                        </Animated.View>
                        <Text className="text-white text-xs font-semibold ml-1">AI</Text>
                    </View>

                    {/* Score Badge */}
                    <View className="absolute top-2 right-2 bg-black/70 px-2 py-1 rounded-full">
                        <Text className="text-white text-xs font-bold">
                            {item.recommendationScore}pts
                        </Text>
                    </View>
                </View>

                <View className="mt-3">
                    <Text
                        className="text-base font-semibold mb-1"
                        style={{ color: isDark ? Colors.dark.text : Colors.light.text }}
                        numberOfLines={2}
                    >
                        {item.name}
                    </Text>

                    <Text
                        className="text-sm font-bold mb-2"
                        style={{ color: isDark ? Colors.dark.text : Colors.light.text }}
                    >
                        Rs {item.price?.toFixed(2)}
                    </Text>

                    {renderRecommendationBadge(item.recommendationSources)}

                    <View className="flex-row justify-between items-center mt-3">
                        <Pressable
                            onPress={() => handleAddToCart(item)}
                            className="flex-1 py-2 rounded-lg mr-2 flex-row items-center justify-center bg-primary"
                        >
                            <ShoppingBag size={14} color="white" />
                            <Text className="text-white font-medium text-xs ml-1">Add</Text>
                        </Pressable>

                        <Pressable
                            onPress={() => handleToggleWishlist(item)}
                            className="w-10 h-10 rounded-lg items-center justify-center"
                            style={({ pressed }) => ({
                                backgroundColor: isInWishlist(item._id)
                                    ? "#FF3B3020"
                                    : isDark
                                        ? Colors.dark.inputBackground
                                        : Colors.light.inputBackground,
                                opacity: pressed ? 0.7 : 1
                            })}
                        >
                            <TrendingUp
                                size={16}
                                color={isInWishlist(item._id) ? Colors.common.error : Colors.primary}
                            />
                        </Pressable>
                    </View>
                </View>
            </Pressable>
        </View>
    );

    const renderEmptyState = () => (
        <View className="flex-1 justify-center items-center px-8">
            <Animated.View style={sparkleStyle}>
                <Sparkles size={64} color={Colors.primary} />
            </Animated.View>
            <Text
                className="text-xl font-semibold text-center mb-4 mt-4"
                style={{ color: isDark ? Colors.dark.text : Colors.light.text }}
            >
                Discovering Popular Products
            </Text>
            <Text
                className="text-base text-center mb-8"
                style={{ color: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText }}
            >
                Our AI is analyzing trending products across all users to bring you the most popular items!
            </Text>
            <Pressable
                onPress={() => router.push("/(tabs)")}
                className="py-3 px-6 rounded-lg flex-row items-center"
                style={({ pressed }) => ({
                    backgroundColor: Colors.primary,
                    opacity: pressed ? 0.8 : 1
                })}
            >
                <ShoppingBag size={18} color="white" />
                <Text className="text-white font-semibold ml-2">Start Shopping</Text>
            </Pressable>
        </View>
    );

    if (loading) {
        return (
            <View
                className="flex-1"
                style={{ backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}
            >
                <Header
                    onMenuPress={() => setSidebarVisible(true)}
                    onCartPress={() => router.push("/(tabs)/cart")}
                />
                <DreamSpaceLoadingState />
            </View>
        );
    }

    if (error) {
        return (
            <View
                className="flex-1"
                style={{ backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}
            >
                <Header
                    onMenuPress={() => setSidebarVisible(true)}
                    onCartPress={() => router.push("/(tabs)/cart")}
                />
                <View className="flex-1 justify-center items-center px-8">
                    <Text
                        className="text-lg font-semibold text-center mb-4"
                        style={{ color: isDark ? Colors.dark.text : Colors.light.text }}
                    >
                        {error}
                    </Text>
                    <Pressable
                        onPress={fetchRecommendations}
                        className="py-3 px-6 rounded-lg"
                        style={({ pressed }) => ({
                            backgroundColor: Colors.primary,
                            opacity: pressed ? 0.8 : 1
                        })}
                    >
                        <Text className="text-white font-semibold">Try Again</Text>
                    </Pressable>
                </View>
            </View>
        );
    }

    return (
        <View
            className="flex-1"
            style={{ backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}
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
                {/* Header Section */}
                <View className="mx-4 mt-4 mb-4">
                    <View className="flex-row items-center mb-2">
                        <Animated.View style={brainStyle}>
                            <Brain size={28} color={Colors.primary} />
                        </Animated.View>
                        <Text
                            className="text-2xl font-bold ml-3"
                            style={{ color: isDark ? Colors.dark.text : Colors.light.text }}
                        >
                            AI Recommendations
                        </Text>
                    </View>
                    <Text
                        className="text-base"
                        style={{ color: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText }}
                    >
                        Trending products based on global popularity
                    </Text>
                </View>

                {recommendations.length > 0 ? (
                    <FlatList
                        data={recommendations}
                        renderItem={renderProductItem}
                        keyExtractor={(item) => item._id}
                        numColumns={2}
                        contentContainerStyle={{
                            paddingHorizontal: 16,
                            paddingBottom: 16,
                        }}
                        columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 8 }}
                        showsVerticalScrollIndicator={false}
                    />
                ) : (
                    renderEmptyState()
                )}
            </View>
        </View>
    );
}
