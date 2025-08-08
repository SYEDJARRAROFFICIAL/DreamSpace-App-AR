import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing,
  Alert,
  StatusBar,
  Platform,
  Modal
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  ChevronLeft,
  Heart,
  Star,
  Minus,
  Plus,
  ShoppingCart,
  Eye,
  Shield,
  Truck,
  RotateCcw,
  Box,
  X
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Button from "../../components/ui/Button";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useProductStore } from "@/store/productStore";
import ReviewsSection from "../../components/reviews/ReviewsSection";
import { createPlatformShadow, getStatusBarConfig, getStatusBarHeight } from "@/utils/platformStyles";

const { width } = Dimensions.get("window");

export default function ProductScreen() {
  const { isDark } = useTheme();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdding, setIsAdding] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isFullScreenVisible, setIsFullScreenVisible] = useState(false);
  const [showReviews, setShowReviews] = useState(false);
  const { products } = useProductStore();

  // Enhanced animations
  const favoriteScale = useRef(new Animated.Value(1)).current;
  const addToCartOpacity = useRef(new Animated.Value(1)).current;
  const arButtonScale = useRef(new Animated.Value(1)).current;
  const scrollY = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const imageScrollViewRef = useRef<ScrollView>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  // Parallax and reveal animations
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, []);

  const params = useLocalSearchParams();
  const productId = params.id as string;
  const product = products.find((p) => p._id === productId);

  // Check if product is in wishlist
  const isFavorite = product ? isInWishlist(product._id) : false;

  if (!product) {
    return (
      <View className="flex-1 justify-center items-center p-4">
        <Text className="text-lg font-semibold mb-4">Product not found</Text>
        <Button
          title="Go Back"
          onPress={() => router.back()}
          className="w-48"
        />
      </View>
    );
  }

  const handleViewInAR = () => {
    // Animate AR button
    Animated.sequence([
      Animated.timing(arButtonScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true
      }),
      Animated.timing(arButtonScale, {
        toValue: 1,
        duration: 150,
        easing: Easing.bounce,
        useNativeDriver: true
      })
    ]).start();

    // AR functionality placeholder
    Alert.alert(
      "🥽 AR Experience",
      `View ${product.name} in your space using augmented reality!`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Launch AR", onPress: () => console.log("Launching AR...") }
      ]
    );
  };

  const handleFavoritePress = () => {
    if (!product) return;

    toggleWishlist(product);

    // Animate the favorite button
    Animated.sequence([
      Animated.timing(favoriteScale, {
        toValue: 1.2,
        duration: 100,
        easing: Easing.ease,
        useNativeDriver: true
      }),
      Animated.timing(favoriteScale, {
        toValue: 1,
        duration: 200,
        easing: Easing.ease,
        useNativeDriver: true
      })
    ]).start();
  };

  const handleAddToCart = async () => {
    if (!Number.isFinite(quantity) || quantity < 1) {
      Alert.alert("Error", "Please select a valid quantity.");
      setQuantity(1);
      return;
    }

    setIsAdding(true);

    // Animate button press
    Animated.sequence([
      Animated.timing(addToCartOpacity, {
        toValue: 0.7,
        duration: 100,
        useNativeDriver: true
      }),
      Animated.timing(addToCartOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true
      })
    ]).start();

    try {
      await addToCart(product, quantity);
      router.replace("/(tabs)/cart");
    } catch (error: any) {
      console.error("Failed to add to cart:", error);
      if (error.message === "Unauthorized: Please log in again") {
        router.push("/login");
      } else {
        Alert.alert("Error", error.message || "Failed to add to cart. Please try again.");
      }
    } finally {
      setIsAdding(false);
    }
  };

  const handleQuantityChange = (value: number) => {
    if (Number.isFinite(value) && value >= 1) {
      setQuantity(Math.floor(value));
    } else {
      setQuantity(1);
    }
  };

  const handleImagePress = () => {
    setIsFullScreenVisible(true);
  };

  const closeFullScreen = () => {
    setIsFullScreenVisible(false);
  };

  const handleDotPress = (index: number) => {
    imageScrollViewRef.current?.scrollTo({ x: index * width, animated: true });
  };

  return (
    <Animated.View
      style={{ flex: 1, opacity: fadeAnim }}
      className={`${isDark ? "bg-dark-background" : "bg-light-background"}`}
    >
      <StatusBar
        {...getStatusBarConfig(isDark)}
      />

      {/* Enhanced Floating Header with Android padding */}
      <View
        className="absolute left-6 right-6 z-20 flex-row justify-between items-center"
        style={{
          top: Platform.OS === 'android' ? getStatusBarHeight() + 12 : 12
        }}
      >
        <TouchableOpacity
          className={`w-12 h-12 rounded-2xl items-center justify-center ${isDark ? "bg-dark-card/95" : "bg-light-card/95"
            }`}
          style={{
            ...createPlatformShadow({
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.25,
              shadowRadius: 8,
              elevation: 8,
            })
          }}
          onPress={() => router.back()}
        >
          <ChevronLeft
            size={24}
            color={isDark ? Colors.dark.text : Colors.light.text}
          />
        </TouchableOpacity>

        <View className="flex-row space-x-4">
          {/* AR Button */}
          {product.isAR && (
            <Animated.View style={{ transform: [{ scale: arButtonScale }] }}>
              <TouchableOpacity
                className="w-12 h-12 rounded-2xl items-center mr-2 justify-center bg-purple-500"
                style={{
                  ...createPlatformShadow({
                    shadowColor: '#8b5cf6',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.4,
                    shadowRadius: 8,
                    elevation: 8,
                  })
                }}
                onPress={handleViewInAR}
              >
                <Box
                  size={22}
                  color={Colors.common.white}
                />
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Favorite Button */}
          <TouchableOpacity
            className={`w-12 h-12 rounded-2xl items-center justify-center ${isDark ? "bg-dark-card/95" : "bg-light-card/95"
              }`}
            style={{
              ...createPlatformShadow({
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.25,
                shadowRadius: 8,
                elevation: 8,
              })
            }}
            onPress={handleFavoritePress}
          >
            <Animated.View style={{ transform: [{ scale: favoriteScale }] }}>
              <Heart
                size={22}
                color={isFavorite ? Colors.common.error : (isDark ? Colors.dark.text : Colors.light.text)}
                fill={isFavorite ? Colors.common.error : "none"}
              />
            </Animated.View>
          </TouchableOpacity>
        </View>
      </View>

      <Animated.ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {/* Enhanced Product Image with Parallax */}
        <Animated.View
          className="overflow-hidden"
          style={{
            transform: [
              {
                translateY: scrollY.interpolate({
                  inputRange: [0, 300],
                  outputRange: [0, -50],
                  extrapolate: 'clamp',
                }),
              },
            ],
          }}
        >
          <View className="relative">
            {/* Horizontal ScrollView for images */}
            <ScrollView
              ref={imageScrollViewRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                { useNativeDriver: false }
              )}
              onMomentumScrollEnd={(event) => {
                const newIndex = Math.round(
                  event.nativeEvent.contentOffset.x / width
                );
                setSelectedImageIndex(newIndex);
              }}
              scrollEventThrottle={16}
              style={{ width }}
            >
              {product.images.map((img, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={handleImagePress}
                  activeOpacity={0.9}
                  style={{ width }}
                >
                  <Image
                    source={{ uri: img.url }}
                    className="w-full h-96"
                    resizeMode="cover"
                  />
                  {/* Tap to zoom indicator */}
                  <Animated.View
                    className={`absolute top-4 right-4 px-3 py-2 rounded-full flex-row items-center ${isDark ? "bg-dark-card/50" : "bg-light-card/50"
                      }`}
                    style={{
                      opacity: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 0.8],
                      }),
                    }}
                  >
                    <Eye size={16} color="white" />
                    <Text className="text-white text-xs font-medium ml-2">Tap to zoom</Text>
                  </Animated.View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Premium Gradient Overlay */}
            <View
              className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20"
            />

            {/* Image Indicators */}
            {product.images.length > 1 && (
              <View className="absolute bottom-6 left-0 right-0 flex-row justify-center items-center">
                {product.images.map((_, index) => {
                  const inputRange = [
                    (index - 1) * width,
                    index * width,
                    (index + 1) * width,
                  ];

                  const dotWidth = scrollX.interpolate({
                    inputRange,
                    outputRange: [10, 24, 10], // active dot becomes a pill
                    extrapolate: "clamp",
                  });

                  const opacity = scrollX.interpolate({
                    inputRange,
                    outputRange: [0.6, 1, 0.6],
                    extrapolate: "clamp",
                  });

                  return (
                    <TouchableOpacity
                      key={index}
                      onPress={() => handleDotPress(index)}
                      activeOpacity={0.8}
                      hitSlop={{ top: 10, bottom: 10, left: 5, right: 5 }}
                    >
                      <Animated.View
                        style={{
                          width: dotWidth,
                          height: 10,
                          borderRadius: 5,
                          backgroundColor: Colors.common.white,
                          opacity,
                          marginHorizontal: 4,
                        }}
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        </Animated.View>

        {/* Premium Features Banner */}
        <View className="px-6 py-4">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 8 }}
            className="flex-row"
          >
            <View className={`flex-row items-center px-4 py-3 mr-3 rounded-full ${isDark ? 'bg-dark-card' : 'bg-light-card'
              }`}
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}>
              <Shield size={18} color={Colors.common.success} />
              <Text className={`text-sm font-semibold ml-2 ${isDark ? 'text-dark-text' : 'text-light-text'
                }`}>
                Quality Assured
              </Text>
            </View>

            <View className={`flex-row items-center px-4 py-3 mr-3 rounded-full ${isDark ? 'bg-dark-card' : 'bg-light-card'
              }`}
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}>
              <Truck size={18} color={Colors.common.info} />
              <Text className={`text-sm font-semibold ml-2 ${isDark ? 'text-dark-text' : 'text-light-text'
                }`}>
                Fast Delivery
              </Text>
            </View>

            <View className={`flex-row items-center px-4 py-3 rounded-full ${isDark ? 'bg-dark-card' : 'bg-light-card'
              }`}
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}>
              <RotateCcw size={18} color={Colors.common.warning} />
              <Text className={`text-sm font-semibold ml-2 ${isDark ? 'text-dark-text' : 'text-light-text'
                }`}>
                Easy Returns
              </Text>
            </View>
          </ScrollView>
        </View>

        {/* Enhanced Product Info Card */}
        <View
          className={`mx-6 mb-4 p-6 rounded-3xl ${isDark ? "bg-dark-card" : "bg-light-card"
            }`}
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.1,
            shadowRadius: 24,
            elevation: 8,
          }}
        >
          {/* Product Title and Price */}
          <View className="flex-row justify-between items-start mb-6">
            <View className="flex-1 mr-4">
              <Text
                className={`text-3xl font-black leading-tight ${isDark ? "text-dark-text" : "text-light-text"
                  }`}
              >
                {product.name}
              </Text>
            </View>

            <View className="items-end">
              <Text
                className={`text-3xl font-black ${isDark ? Colors.primaryDark : Colors.primary
                  }`}
                style={{ color: isDark ? Colors.primaryDark : Colors.primary }}
              >
                Rs {product.price.toFixed(2)}
              </Text>
            </View>
          </View>

          {/* Rating and Reviews */}
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-row items-center">
              <View className={`flex-row px-3 py-2 rounded-full items-center ${isDark ? 'bg-dark-inputBackground' : 'bg-light-inputBackground'
                }`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={18}
                    color={Colors.common.star}
                    fill={
                      star <= Math.floor(product.ratings.average)
                        ? Colors.common.starFilled
                        : "none"
                    }
                    style={{ marginRight: 2 }}
                  />
                ))}
                <Text
                  className={`text-sm font-bold ml-2 ${isDark ? "text-dark-text" : "text-light-text"
                    }`}
                >
                  {product.ratings.average.toFixed(1)}
                </Text>
              </View>

              <Text
                className={`text-sm ml-3 ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                  }`}
              >
                ({product.ratings.count} reviews)
              </Text>
            </View>
          </View>

          {/* Description */}
          <View className="mb-8">
            <Text
              className={`text-xl font-black mb-4 ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Description
            </Text>
            <Text
              className={`text-base leading-7 ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                }`}
            >
              {product.description}
            </Text>
          </View>

          {/* Divider */}
          <View className={`h-px my-6 ${isDark ? "bg-dark-border" : "bg-light-border"
            }`} />

          {/* Enhanced Quantity Controls */}
          <View className="mb-8">
            <Text
              className={`text-xl font-black mb-5 ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Quantity
            </Text>
            <View className="flex-row items-center justify-between">
              <View className={`flex-row items-center rounded-2xl overflow-hidden ${isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground"
                }`}
                style={{
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.08,
                  shadowRadius: 8,
                  elevation: 2,
                }}
              >
                <TouchableOpacity
                  className={`w-16 h-16 items-center justify-center ${quantity <= 1
                    ? (isDark ? "bg-dark-input-bg" : "bg-light-input-bg")
                    : (isDark ? "bg-dark-card" : "bg-light-card")
                    }`}
                  onPress={() => handleQuantityChange(quantity - 1)}
                  disabled={quantity <= 1 || isAdding}
                  style={{
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.1,
                    shadowRadius: 2,
                    elevation: 1,
                  }}
                >
                  <Minus
                    size={24}
                    color={
                      quantity <= 1
                        ? (isDark ? Colors.dark.secondaryText : Colors.light.secondaryText)
                        : (isDark ? Colors.dark.text : Colors.light.text)
                    }
                  />
                </TouchableOpacity>

                <View className={`w-20 h-16 items-center justify-center ${isDark ? "bg-dark-card" : "bg-light-card"
                  }`}>
                  <Text
                    className={`text-2xl font-black ${isDark ? "text-dark-text" : "text-light-text"
                      }`}
                  >
                    {quantity}
                  </Text>
                </View>

                <TouchableOpacity
                  className={`w-16 h-16 items-center justify-center ${isAdding
                    ? (isDark ? "bg-gray-700" : "bg-gray-200")
                    : (isDark ? "bg-dark-card" : "bg-light-card")
                    }`}
                  onPress={() => handleQuantityChange(quantity + 1)}
                  disabled={isAdding}
                  style={{
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.1,
                    shadowRadius: 2,
                    elevation: 1,
                  }}
                >
                  <Plus
                    size={24}
                    color={
                      isAdding
                        ? (isDark ? Colors.dark.secondaryText : Colors.light.secondaryText)
                        : (isDark ? Colors.dark.text : Colors.light.text)
                    }
                  />
                </TouchableOpacity>
              </View>

              <View className="items-end">
                <Text
                  className={`text-sm font-semibold ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                    }`}
                >
                  Subtotal
                </Text>
                <Text
                  className={`text-3xl font-black`}
                  style={{
                    color: isDark ? Colors.primaryDark : Colors.primary
                  }}
                >
                  Rs {(product.price * quantity).toFixed(2)}
                </Text>
              </View>
            </View>
          </View>

          {/* Additional Info */}
          <View className="mb-6">
            <Text
              className={`text-lg font-bold mb-3 ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Product Details
            </Text>
            <View className="space-y-2">
              <View className="flex-row">
                <Text
                  className={`w-28 font-medium ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                    }`}
                >
                  Brand:
                </Text>
                <Text
                  className={`flex-1 ${isDark ? "text-dark-text" : "text-light-text"
                    }`}
                >
                  {product.brand || "Unknown"}
                </Text>
              </View>
              <View className="flex-row">
                <Text
                  className={`w-28 font-medium ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                    }`}
                >
                  Availability:
                </Text>
                <Text
                  className={`flex-1 font-medium ${product.stock > 0
                    ? (isDark ? "text-emerald-400" : "text-emerald-600")
                    : (isDark ? "text-rose-400" : "text-rose-600")
                    }`}
                >
                  {product.stock > 0 ? `In Stock (${product.stock} units)` : "Out of Stock"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Reviews Section */}
        <View
          className={`mx-6 mb-4 p-6 rounded-3xl ${isDark ? "bg-dark-card" : "bg-light-card"
            }`}
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.1,
            shadowRadius: 24,
            elevation: 8,
          }}
        >
          {/* Reviews Header */}
          <View className="flex-row justify-between items-center mb-6">
            <View className="flex-row items-center">
              <View className="flex-row items-center mr-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={20}
                    color={Colors.common.star}
                    fill={
                      star <= Math.floor(product.ratings.average)
                        ? Colors.common.starFilled
                        : "none"
                    }
                    style={{ marginRight: 2 }}
                  />
                ))}
                <Text
                  className={`text-lg font-bold ml-2 ${isDark ? "text-dark-text" : "text-light-text"
                    }`}
                >
                  {product.ratings.average.toFixed(1)}
                </Text>
              </View>
              <Text
                className={`text-sm ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                  }`}
              >
                ({product.ratings.count} reviews)
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setShowReviews(!showReviews)}
              className={`flex-row items-center px-4 py-2 rounded-full ${isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground"
                }`}
            >
              <Text
                className={`text-sm font-semibold ${isDark ? "text-dark-text" : "text-light-text"
                  }`}
              >
                {showReviews ? 'Hide Reviews' : 'View All Reviews'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Quick Review Summary */}
          {!showReviews && (
            <View>
              <Text
                className={`text-base ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                  }`}
              >
                Customers love the quality and design.
                {product.ratings.count > 0 &&
                  ` ${Math.round((product.ratings.average / 5) * 100)}% recommend this product.`
                }
              </Text>
            </View>
          )}
        </View>

        {/* Full Reviews Modal */}
        <Modal
          visible={showReviews}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setShowReviews(false)}
        >
          <View className={`flex-1 ${isDark ? "bg-dark-background" : "bg-light-background"}`}>
            {/* Header */}
            <View className={`px-6 py-4 border-b ${isDark ? "border-dark-border bg-dark-card" : "border-light-border bg-light-card"
              }`}>
              <View className="flex-row justify-between items-center">
                <Text
                  className={`text-xl font-bold ${isDark ? "text-dark-text" : "text-light-text"
                    }`}
                >
                  Customer Reviews
                </Text>
                <TouchableOpacity
                  onPress={() => setShowReviews(false)}
                  className={`w-10 h-10 rounded-full items-center justify-center ${isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground"
                    }`}
                >
                  <X size={20} color={isDark ? Colors.dark.text : Colors.light.text} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Reviews Content */}
            <ReviewsSection productId={product._id} />
          </View>
        </Modal>
      </Animated.ScrollView>

      {/* Enhanced Sticky Footer */}
      <Animated.View
        style={{
          opacity: addToCartOpacity,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.15,
          shadowRadius: 16,
          elevation: 16,
        }}
        className={`px-6 py-5 border-t ${isDark
          ? "bg-dark-card border-dark-border"
          : "bg-light-card border-light-border"
          }`}
      >
        {/* Price and AR Section */}
        <View className="flex-row justify-between items-center mb-4">
          <View>
            <Text
              className={`text-sm font-semibold ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                }`}
            >
              Total Price
            </Text>
            <Text
              className={`text-3xl font-black`}
              style={{
                color: isDark ? Colors.primaryDark : Colors.primary
              }}
            >
              Rs {(product.price * quantity).toFixed(2)}
            </Text>
          </View>

          {/* AR Preview Button */}
          {product.isAR && (
            <Animated.View style={{ transform: [{ scale: arButtonScale }] }}>
              <TouchableOpacity
                className="flex-row items-center px-5 py-4 rounded-2xl bg-purple-500"
                style={{
                  shadowColor: '#8b5cf6',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 6,
                }}
                onPress={handleViewInAR}
              >
                <Box size={20} color={Colors.common.white} />
                <Text className="text-white text-sm font-bold ml-2">View in AR</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>

        {/* Action Buttons Row */}
        <View className="flex-row space-x-4">
          <Button
            title={isAdding ? "Adding..." : "Add to Cart"}
            onPress={handleAddToCart}
            className="flex-1 flex-row items-center justify-center px-6 py-4 rounded-2xl"
            disabled={isAdding || product.stock === 0}
            icon={
              <ShoppingCart
                size={20}
                color={Colors.common.white}
              />
            }
          />
        </View>

        {product.stock === 0 && (
          <Text className={`text-center text-sm mt-3 font-semibold ${isDark ? 'text-red-400' : 'text-red-600'
            }`}>
            Currently out of stock
          </Text>
        )}
      </Animated.View>

      {/* Full Screen Image Modal */}
      <Modal
        visible={isFullScreenVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeFullScreen}
        statusBarTranslucent={true}
      >
        <View className={`flex-1 ${isDark ? "bg-dark-background" : "bg-light-background"}`}>
          <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={isDark ? Colors.dark.background : Colors.light.background} />

          {/* Close Button */}
          <TouchableOpacity
            className={`absolute top-12 right-6 z-20 w-12 h-12 rounded-full items-center justify-center ${isDark ? "bg-dark-card/50" : "bg-light-card/50"
              }`}
            onPress={closeFullScreen}
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 8,
              elevation: 8,
            }}
          >
            <X size={24} color="white" />
          </TouchableOpacity>

          {/* Image Container */}
          <View className="flex-1 justify-center items-center">
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) => {
                const newIndex = Math.round(event.nativeEvent.contentOffset.x / width);
                setSelectedImageIndex(newIndex);
              }}
              contentOffset={{ x: selectedImageIndex * width, y: 0 }}
              style={{ flex: 1 }}
            >
              {product.images.map((image, index) => (
                <View key={index} style={{ width, flex: 1, justifyContent: 'center' }}>
                  <ScrollView
                    maximumZoomScale={3}
                    minimumZoomScale={1}
                    showsVerticalScrollIndicator={false}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{
                      flex: 1,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Image
                      source={{ uri: image.url }}
                      style={{
                        width: width * 0.95,
                        height: width * 0.95,
                        resizeMode: 'contain',
                      }}
                    />
                  </ScrollView>
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Image Indicators */}
          {product.images.length > 1 && (
            <View className="absolute bottom-16 left-0 right-0 flex-row justify-center space-x-2">
              {product.images.map((_, index) => (
                <TouchableOpacity
                  key={index}
                  className={`w-3 h-3 rounded-full ${index === selectedImageIndex ? 'bg-white' : 'bg-white/50'
                    }`}
                  onPress={() => setSelectedImageIndex(index)}
                />
              ))}
            </View>
          )}

          {/* Image Counter and Instructions */}
          <View className="absolute bottom-6 left-6 right-6">
            <Text className="text-white text-center text-sm opacity-75 mb-2">
              Pinch to zoom • Swipe to browse
            </Text>
            <Text className="text-white text-center text-base font-medium">
              {selectedImageIndex + 1} of {product.images.length}
            </Text>
          </View>
        </View>
      </Modal>
    </Animated.View>
  );
}