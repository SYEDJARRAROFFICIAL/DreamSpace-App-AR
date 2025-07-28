import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    Platform,
    ActivityIndicator,
    Image,
    Dimensions,
    TextInput,
    FlatList,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft, Search, Grid, List, X, RefreshCw, AlertCircle } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { useCategoryStore } from "@/store/categoryStore";
import { Category } from "@/store/categoryStore"; // Use Category from categoryStore
import Colors from "@/constants/Colors";
import Animated, {
    FadeIn,
    FadeInDown,
    FadeInRight,
    interpolate,
    Layout,
    runOnJS,
    SlideInLeft,
    SlideInRight,
    useAnimatedReaction,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;
const { width: screenWidth } = Dimensions.get("window");
const SHIMMER_WIDTH = 100;

const useShimmerAnimation = () => {
    const shimmerValue = useSharedValue(-1);
    const [shimmerKey, setShimmerKey] = useState(0);

    useAnimatedReaction(
        () => shimmerValue.value,
        (current) => {
            if (current >= 1) {
                shimmerValue.value = -1;
                runOnJS(setShimmerKey)((prev) => prev + 1);
            }
        }
    );

    useEffect(() => {
        shimmerValue.value = withTiming(1, { duration: 1000 });
    }, [shimmerKey]);

    const shimmerStyle = useAnimatedStyle(() => ({
        transform: [
            {
                translateX: interpolate(
                    shimmerValue.value,
                    [-1, 1],
                    [-SHIMMER_WIDTH * 2, screenWidth + SHIMMER_WIDTH]
                ),
            },
        ],
    }));

    return shimmerStyle;
};

// Skeleton component for loading state
// const CategorySkeleton = ({ isDark, viewMode, index }: {
//     isDark: boolean;
//     viewMode: "grid" | "list";
//     index: number;
// }) => {
//     const bgColor = isDark ? Colors.dark.skeleton : Colors.light.skeleton;

//     if (viewMode === "grid") {
//         return (
//             <Animated.View
//                 entering={FadeInDown.delay(index * 80).duration(400)}
//                 className="mb-4 rounded-xl overflow-hidden"
//                 style={{ width: CARD_WIDTH }}
//             >
//                 <View
//                     className="aspect-square rounded-xl"
//                     style={{ backgroundColor: bgColor }}
//                 />
//                 <View className="p-3">
//                     <View className={`h-5 rounded-full mb-1`} style={{ backgroundColor: bgColor }} />
//                     <View className={`h-4 rounded-full w-3/4`} style={{ backgroundColor: bgColor }} />
//                 </View>
//             </Animated.View>
//         );
//     }

//     return (
//         <Animated.View
//             entering={FadeInRight.delay(index * 50).duration(400)}
//             className="mb-3"
//         >
//             <View
//                 className={`flex-row items-center p-4 rounded-2xl ${isDark ? "bg-dark-card/80" : "bg-light-card"}`}
//             >
//                 <View className="rounded-xl overflow-hidden w-16 h-16" style={{ backgroundColor: bgColor }} />
//                 <View className="ml-4 flex-1">
//                     <View className={`h-5 rounded-full`} style={{ backgroundColor: bgColor, width: '70%' }} />
//                     <View className={`h-4 rounded-full mt-2`} style={{ backgroundColor: bgColor, width: '50%' }} />
//                 </View>
//                 <View style={{ transform: [{ rotate: "180deg" }] }}>
//                     <ChevronLeft size={20} color={isDark ? "#888" : "#999"} />
//                 </View>
//             </View>
//         </Animated.View>
//     );
// };

const CategorySkeleton = ({ isDark, viewMode, index }: {
    isDark: boolean;
    viewMode: "grid" | "list";
    index: number;
}) => {
    const shimmerStyle = useShimmerAnimation();
    const baseColor = isDark ? Colors.dark.skeleton : Colors.light.skeleton;
    const highlightColor = isDark ? Colors.dark.skeletonHighlight : Colors.light.skeletonHighlight;

    const shimmerCommonStyle = {
        position: "absolute" as const,
        top: 0,
        left: 0,
        height: "100%" as `${number}%`,
        width: SHIMMER_WIDTH,
        backgroundColor: highlightColor,
        opacity: 0.7
    };

    if (viewMode === "grid") {
        return (
            <Animated.View
                entering={FadeInDown.delay(index * 80).duration(400)}
                className="mb-4 rounded-xl overflow-hidden relative"
                style={{
                    width: CARD_WIDTH,
                    backgroundColor: baseColor
                }}
            >
                {/* Shimmer Effect */}
                <Animated.View style={[shimmerStyle, shimmerCommonStyle]} />

                <View className="aspect-square rounded-xl relative z-10" style={{ backgroundColor: baseColor }} />
                <View className="p-3 relative z-10">
                    <View
                        className="h-5 rounded-full mb-1"
                        style={{ backgroundColor: baseColor }}
                    />
                    <View
                        className="h-4 rounded-full w-3/4"
                        style={{ backgroundColor: baseColor }}
                    />
                </View>
            </Animated.View>
        );
    }

    return (
        <Animated.View
            entering={FadeInRight.delay(index * 50).duration(400)}
            className="mb-3"
        >
            <View
                className="flex-row items-center p-4 rounded-2xl relative overflow-hidden"
                style={{ backgroundColor: baseColor }}
            >
                {/* Shimmer Effect */}
                <Animated.View style={[shimmerStyle, shimmerCommonStyle]} />

                <View
                    className="rounded-xl w-16 h-16 relative z-10"
                    style={{ backgroundColor: baseColor }}
                />
                <View className="ml-4 flex-1 relative z-10">
                    <View
                        className="h-5 rounded-full"
                        style={{ backgroundColor: baseColor, width: '70%' }}
                    />
                    <View
                        className="h-4 rounded-full mt-2"
                        style={{ backgroundColor: baseColor, width: '50%' }}
                    />
                </View>
                <View
                    className="relative z-10"
                    style={{ transform: [{ rotate: "180deg" }] }}
                >
                    <ChevronLeft size={20} color={baseColor} />
                </View>
            </View>
        </Animated.View>
    );
};

export default function AllCategoriesScreen() {
    const { isDark } = useTheme();
    const { categories, fetchCategories, isLoading, error } = useCategoryStore();
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [searchQuery, setSearchQuery] = useState("");
    const [refreshing, setRefreshing] = useState(false);
    const [showSearchBar, setShowSearchBar] = useState(false);
    const { category: selectedCategoryId } = useLocalSearchParams();
    const searchInputRef = useRef<TextInput>(null);

    // Filter categories based on search query
    const filtered = useMemo(
        () =>
            (categories || []).filter((c) =>
                c.name.toLowerCase().includes(searchQuery.toLowerCase())
            ),
        [categories, searchQuery]
    );

    // Fetch categories on mount
    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    // Handle refresh
    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            await fetchCategories();
        } catch (error) {
            console.error("Error refreshing categories:", error);
        } finally {
            setRefreshing(false);
        }
    };

    // Handle category press to navigate to CategoriesScreen with category id
    const handleCategoryPress = (category: Category) => {
        router.push({
            pathname: "/(tabs)/browse",
            params: { category: category.id },
        });
    };

    // Toggle search bar visibility
    const toggleSearchBar = () => {
        setShowSearchBar(!showSearchBar);
        if (!showSearchBar) {
            setTimeout(() => searchInputRef.current?.focus(), 100);
        }
    };

    // Clear search
    const clearSearch = () => {
        setSearchQuery("");
        setShowSearchBar(false);
    };

    // Render grid item
    const renderGrid = ({ item, index }: { item: Category; index: number }) => (
        <Animated.View
            entering={FadeInDown.delay(index * 50).duration(400)}
            layout={Layout.delay(100)}
            className="mb-4"
            style={{ width: CARD_WIDTH }}
        >
            <TouchableOpacity
                onPress={() => handleCategoryPress(item)}
                activeOpacity={0.8}
            >
                <Animated.View
                    className={`rounded-2xl overflow-hidden aspect-square ${isDark ? "bg-dark-card/80" : "bg-light-card"} ${selectedCategoryId === item.id ? "border-2 border-primary" : "border border-transparent"
                        }`}
                    style={{
                        shadowRadius: 12,
                        shadowOpacity: isDark ? 0.15 : 0.05,
                        shadowOffset: { width: 0, height: 4 },
                    }}
                >
                    <Image
                        source={{ uri: item.image }}
                        className="w-full h-full"
                        resizeMode="cover"
                    />
                </Animated.View>
                <Text
                    className={`mt-2 text-center font-bold ${isDark ? "text-dark-text" : "text-light-text"}`}
                    numberOfLines={1}
                >
                    {item.name}
                </Text>
            </TouchableOpacity>
        </Animated.View>
    );

    // Render list item
    const renderList = ({ item, index }: { item: Category; index: number }) => (
        <Animated.View
            entering={FadeInRight.delay(index * 50).duration(400)}
            layout={Layout.delay(100)}
            className="mb-3"
        >
            <TouchableOpacity
                onPress={() => handleCategoryPress(item)}
                activeOpacity={0.8}
                className={`flex-row items-center p-4 rounded-2xl ${isDark ? "bg-dark-card/80" : "bg-light-card"} ${selectedCategoryId === item.id ? "border border-primary" : ""
                    }`}
            >
                <View className="rounded-xl overflow-hidden w-16 h-16">
                    <Image
                        source={{ uri: item.image }}
                        className="w-full h-full"
                        resizeMode="cover"
                    />
                </View>
                <View className="ml-4 flex-1">
                    <Text
                        className={`font-bold ${isDark ? "text-dark-text" : "text-light-text"}`}
                        numberOfLines={1}
                    >
                        {item.name}
                    </Text>
                </View>
                <View style={{ transform: [{ rotate: "180deg" }] }}>
                    <ChevronLeft size={20} color={isDark ? "#888" : "#999"} />
                </View>
            </TouchableOpacity>
        </Animated.View>
    );

    // Render empty state
    const renderEmpty = () => (
        <Animated.View
            entering={FadeIn.duration(500)}
            className="flex-1 justify-center items-center py-10"
        >
            <View className="items-center mb-6">
                <AlertCircle
                    size={48}
                    color={isDark ? Colors.primary : Colors.primary}
                />
                <Text className={`text-lg font-bold mt-4 ${isDark ? "text-dark-text" : "text-light-text"}`}>
                    No categories found
                </Text>
                <Text className={`mt-1 text-center ${isDark ? "text-dark-secondary" : "text-light-secondary"}`}>
                    {searchQuery ? "Try another search" : "Check back later"}
                </Text>
            </View>
            <TouchableOpacity
                className={`px-6 py-3 rounded-full flex-row items-center bg-primary`}
                onPress={handleRefresh}
            >
                <RefreshCw
                    size={18}
                    color="white"
                    className="mr-2"
                />
                <Text className="text-white font-medium">Refresh</Text>
            </TouchableOpacity>
        </Animated.View>
    );

    // State flags
    const showSkeletons = isLoading && !refreshing;
    const showProducts = !isLoading && !refreshing && !error && filtered.length > 0;
    const showError = error && !isLoading && !refreshing;
    const showEmptyState = !isLoading && !refreshing && filtered.length === 0;

    return (
        <Animated.View
            className={`flex-1 ${isDark ? "bg-dark-background" : "bg-light-background"}`}
        >
            {/* Fixed Header */}
            <Animated.View
                entering={SlideInLeft.duration(500)}
                className={`
          flex-row items-center justify-between px-4 pb-4
          ${isDark ? "bg-dark-header" : "bg-light-header"}
        `}
                style={{
                    paddingTop: Platform.OS === "web" ? 24 : 48,
                    shadowColor: isDark ? "#000" : "#888",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 6,
                    elevation: 4,
                }}
            >
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-10 h-10 rounded-full items-center justify-center"
                    style={{
                        backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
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

                <Text
                    className={`text-xl font-bold ${isDark ? "text-dark-text" : "text-light-text"}`}
                    numberOfLines={1}
                >
                    All Categories
                </Text>

                <TouchableOpacity
                    onPress={toggleSearchBar}
                    className={`p-2 rounded-full`}
                >
                    <Search
                        size={24}
                        color={isDark ? "#fff" : "#000"}
                    />
                </TouchableOpacity>
            </Animated.View>

            {/* Search Bar */}
            {showSearchBar && (
                <Animated.View
                    entering={FadeInDown.duration(300)}
                    className={`px-4 pb-3 flex-row items-center ${isDark ? "bg-dark-header" : "bg-light-header"}`}
                >
                    <View className="flex-1 flex-row items-center bg-dark-card rounded-xl px-3 h-12">
                        <Search
                            size={20}
                            color={isDark ? "#888" : "#999"}
                            className="mr-2"
                        />
                        <TextInput
                            ref={searchInputRef}
                            placeholder="Search categories..."
                            placeholderTextColor={isDark ? "#888" : "#999"}
                            className={`flex-1 h-full ${isDark ? "text-white" : "text-black"}`}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            autoFocus={true}
                        />
                        {searchQuery ? (
                            <TouchableOpacity
                                className="ml-2"
                                onPress={clearSearch}
                            >
                                <X
                                    size={20}
                                    color={isDark ? "#fff" : "#000"}
                                />
                            </TouchableOpacity>
                        ) : null}
                    </View>
                </Animated.View>
            )}

            {/* View Toggle & Refresh */}
            <Animated.View
                entering={SlideInRight.delay(200).duration(500)}
                className="flex-row justify-between items-center px-4 py-3"
            >
                <View className="flex-row">
                    <TouchableOpacity
                        className={`p-2 rounded-lg mr-2 ${viewMode === "grid" ? "bg-primary/20" : ""}`}
                        onPress={() => setViewMode("grid")}
                    >
                        <Grid size={24} color={viewMode === "grid" ? Colors.primary : isDark ? "#888" : "#999"} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        className={`p-2 rounded-lg ${viewMode === "list" ? "bg-primary/20" : ""}`}
                        onPress={() => setViewMode("list")}
                    >
                        <List size={24} color={viewMode === "list" ? Colors.primary : isDark ? "#888" : "#999"} />
                    </TouchableOpacity>
                </View>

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

            {/* Body Content */}
            <View className="flex-1 px-4 pb-4">
                {/* Loading Skeletons */}
                {showSkeletons && (
                    <View className="flex-1">
                        {viewMode === "grid" ? (
                            <View className="flex-row flex-wrap justify-between">
                                {[...Array(6)].map((_, index) => (
                                    <CategorySkeleton
                                        key={`skeleton-${index}`}
                                        isDark={isDark}
                                        viewMode={viewMode}
                                        index={index}
                                    />
                                ))}
                            </View>
                        ) : (
                            <View>
                                {[...Array(6)].map((_, index) => (
                                    <CategorySkeleton
                                        key={`skeleton-${index}`}
                                        isDark={isDark}
                                        viewMode={viewMode}
                                        index={index}
                                    />
                                ))}
                            </View>
                        )}
                    </View>
                )}

                {/* Error State */}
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
                            <Text className={`text-lg font-bold mt-4 ${isDark ? "text-dark-text" : "text-light-text"}`}>
                                Couldn't load categories
                            </Text>
                            <Text className={`mt-1 text-center ${isDark ? "text-dark-secondary" : "text-light-secondary"}`}>
                                {error}
                            </Text>
                        </View>
                        <TouchableOpacity
                            className={`px-6 py-3 rounded-full flex-row items-center bg-primary`}
                            onPress={handleRefresh}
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

                {/* Empty State */}
                {showEmptyState && renderEmpty()}

                {/* Category List */}
                {showProducts && (
                    <FlatList
                        key={viewMode}
                        data={filtered}
                        renderItem={viewMode === "grid" ? renderGrid : renderList}
                        keyExtractor={(item, index) => `${item.id}-${index}`}
                        numColumns={viewMode === "grid" ? 2 : 1}
                        columnWrapperStyle={viewMode === "grid" ? { justifyContent: "space-between" } : undefined}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 32 }}
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        ListHeaderComponent={
                            <Animated.View
                                entering={FadeInDown.duration(500)}
                                className="px-2 py-3 flex-row justify-between items-center"
                            >
                                <Text
                                    className={`text-sm ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}
                                >
                                    Showing {filtered.length} categories
                                </Text>
                                <Text
                                    className={`text-sm font-medium ${isDark ? "text-primary" : "text-primary"}`}
                                >
                                    {searchQuery ? "Search Results" : "All Categories"}
                                </Text>
                            </Animated.View>
                        }
                    />
                )}

                {/* Refresh Overlay - moved outside body content for proper centering */}
            </View>

            {refreshing && !showSkeletons && (
                <Animated.View
                    entering={FadeIn.duration(300)}
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.1)',
                        justifyContent: 'center',
                        alignItems: 'center',
                        zIndex: 1000,
                    }}
                >
                    <View style={{
                        backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
                        padding: 20,
                        borderRadius: 12,
                        alignItems: 'center',
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.25,
                        shadowRadius: 8,
                        elevation: 5,
                    }}>
                        <ActivityIndicator
                            size="large"
                            color={Colors.primary}
                        />
                        <Text 
                            style={{ 
                                color: isDark ? Colors.dark.text : Colors.light.text,
                                marginTop: 8,
                                fontSize: 14,
                                fontWeight: '500'
                            }}
                        >
                            Refreshing...
                        </Text>
                    </View>
                </Animated.View>
            )}
        </Animated.View>
    );
}