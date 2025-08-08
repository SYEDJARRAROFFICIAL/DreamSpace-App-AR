import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Image,
  Dimensions,
  FlatList,
  Pressable,
  Text,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  useAnimatedScrollHandler,
  Extrapolate,
  withSpring,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { BlurView } from "expo-blur";
import clsx from "clsx";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "@/context/ThemeContext";
import Colors from "@/constants/Colors";
import { useProductStore } from "@/store/productStore";
import CarouselSkeleton from "../skeletons/CarouselSkeleton";
import { Product } from "@/types";
import { getCarouselStyles, createPlatformShadow } from "@/utils/platformStyles";

const { width } = Dimensions.get("window");
const IMAGE_WIDTH = width * 0.75;
const IMAGE_HEIGHT = IMAGE_WIDTH * 0.6;
const IMAGE_GAP = 16;
const VISIBLE_OFFSET = (width - IMAGE_WIDTH) / 2;

interface ImageCarouselProps {
  autoPlay?: boolean;
  interval?: number;
  products?: Product[];
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({
  autoPlay = true,
  interval = 3500,
  products = [],
}) => {
  const { isDark } = useTheme();
  const { isLoading, error, fetchProducts } = useProductStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollX = useSharedValue(0);
  const flatListRef = useRef<FlatList>(null);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const [carouselImages, setCarouselImages] = useState<string[]>([]);
  const carouselScale = useSharedValue(1);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const carouselAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: carouselScale.value }],
  }));


  useEffect(() => {
    if (products?.length) {
      const carouselProducts = products.filter(
        (p) => p.isCarousel === true
      );
      const imgs = carouselProducts
        .map(
          (p) =>
            p.images?.[0]?.url ||
            "https://via.placeholder.com/300x300?text=Fallback"
        )
        .filter((url): url is string => Boolean(url));
      setCarouselImages(imgs);
    } else {
      setCarouselImages([]);
    }
  }, [products]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (autoPlay && carouselImages.length > 1) {
      startAutoPlay();
    }
    return () => stopAutoPlay();
  }, [autoPlay, carouselImages.length, activeIndex]);

  const startAutoPlay = () => {
    stopAutoPlay();
    autoPlayRef.current = setInterval(() => {
      const nextIndex = (activeIndexRef.current + 1) % carouselImages.length;
      scrollToIndex(nextIndex);
    }, interval);
  };

  const stopAutoPlay = () => {
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
      autoPlayRef.current = null;
    }
  };

  const scrollToIndex = (index: number) => {
    if (flatListRef.current && index >= 0 && index < carouselImages.length) {
      // Add subtle bounce animation when changing slides
      carouselScale.value = withSequence(
        withSpring(0.98, { damping: 15, stiffness: 300 }),
        withSpring(1, { damping: 15, stiffness: 300 })
      );
      flatListRef.current.scrollToIndex({ index, animated: true });
      setActiveIndex(index);
    }
  };

  if (isLoading) {
    return <CarouselSkeleton />;
  }

  if (error) {
    return (
      <View
        className={`w-full my-6 justify-center items-center px-6 py-8 mx-4 rounded-2xl border ${isDark
          ? "bg-red-500/10 border-red-500/20"
          : "bg-red-50 border-red-200/50"
          }`}
        style={{ height: IMAGE_HEIGHT + 60 }}
      >
        <View className="items-center">
          <Text className={`text-lg font-semibold mb-2 ${isDark ? "text-red-400" : "text-red-600"
            }`}>
            Failed to load carousel
          </Text>
          <Text className={`text-center mb-4 ${isDark ? "text-red-300/80" : "text-red-500/80"
            }`}>
            {error}
          </Text>
          <Pressable
            onPress={() => fetchProducts("?limit=50")}
            className={`px-6 py-3 rounded-xl ${isDark
              ? "bg-red-500/20 border border-red-500/30"
              : "bg-red-500/10 border border-red-500/20"
              }`}
          >
            <Text className={`font-semibold ${isDark ? "text-red-400" : "text-red-600"
              }`}>
              Retry
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (!carouselImages.length) {
    return (
      <View
        className={`w-full my-6 justify-center items-center px-6 py-8 mx-4 rounded-2xl border ${isDark
          ? "bg-dark-card/30 border-dark-border/40"
          : "bg-light-card/60 border-light-border/60"
          }`}
        style={{ height: IMAGE_HEIGHT + 60 }}
      >
        <View className="items-center">
          <View className={`w-16 h-16 rounded-full mb-4 items-center justify-center ${isDark ? "bg-dark-border/30" : "bg-light-border/30"
            }`}>
            <View className={`w-8 h-8 rounded-lg ${isDark ? "bg-dark-border/50" : "bg-light-border/50"
              }`} />
          </View>
          <Text className={`text-lg font-semibold mb-2 ${isDark ? "text-dark-textSecondary" : "text-light-secondaryText"
            }`}>
            No carousel content
          </Text>
          <Text className={`text-center ${isDark ? "text-dark-textSecondary/70" : "text-light-secondaryText/70"
            }`}>
            No featured products available for display
          </Text>
        </View>
      </View>
    );
  }

  return (
    <Animated.View
      className="w-full my-6"
      style={[{ height: IMAGE_HEIGHT + 50 }, carouselAnimatedStyle]}
    >
      <Animated.FlatList
        ref={flatListRef}
        data={carouselImages}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <CarouselItem item={item} index={index} scrollX={scrollX} />
        )}
        ItemSeparatorComponent={() => <View style={{ width: IMAGE_GAP }} />}
        snapToInterval={IMAGE_WIDTH + IMAGE_GAP}
        snapToAlignment="start"
        decelerationRate="fast"
        initialScrollIndex={0}
        getItemLayout={(_, index) => ({
          length: IMAGE_WIDTH + IMAGE_GAP,
          offset: (IMAGE_WIDTH + IMAGE_GAP) * index,
          index,
        })}
        contentContainerStyle={{ paddingLeft: VISIBLE_OFFSET }}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(event) => {
          const newIndex = Math.round(
            event.nativeEvent.contentOffset.x / (IMAGE_WIDTH + IMAGE_GAP)
          );
          if (newIndex !== activeIndex) {
            setActiveIndex(newIndex);
          }
        }}
        onTouchStart={stopAutoPlay}
        onTouchEnd={() => autoPlay && startAutoPlay()}
      />

      {/* Enhanced Pagination Dots */}
      <BlurView
        className={clsx(
          "absolute bottom-4 self-center px-4 py-3 rounded-2xl overflow-hidden",
          isDark ? "bg-dark-card/50" : "bg-white/95"
        )}
        intensity={isDark ? 50 : 95}
        tint={isDark ? "dark" : "light"}
        style={{
          shadowColor: isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.12)',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 1,
          shadowRadius: 10,
          elevation: 10,
          borderWidth: isDark ? 1 : 0.5,
          borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 4 }}
        >
          <View className="flex-row items-center">
            {carouselImages.map((_, index) => (
              <PaginationDot
                key={index}
                index={index}
                activeIndex={activeIndex}
                onPress={() => scrollToIndex(index)}
                isDark={isDark}
              />
            ))}
          </View>
        </ScrollView>
      </BlurView>
    </Animated.View>
  );
};

// Enhanced Pagination Dot Component
const PaginationDot: React.FC<{
  index: number;
  activeIndex: number;
  onPress: () => void;
  isDark: boolean;
}> = ({ index, activeIndex, onPress, isDark }) => {
  const scale = useSharedValue(1);
  const isActive = activeIndex === index;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.8, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        className="mx-1.5 p-2"
        style={{ opacity: 1 }}
      >
        <Animated.View
          className={`rounded-full transition-all duration-300 ${isActive ? "w-8 h-2.5" : "w-2.5 h-2.5"
            }`}
          style={[
            {
              backgroundColor: isActive
                ? Colors.primary
                : isDark
                  ? 'rgba(148, 163, 184, 0.5)' // Better visibility in dark mode
                  : 'rgba(107, 114, 128, 0.4)', // Better visibility in light mode
              shadowColor: isActive ? Colors.primary : 'transparent',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: isActive ? 0.4 : 0,
              shadowRadius: 4,
              elevation: isActive ? 3 : 0,
            },
          ]}
        />
      </Pressable>
    </Animated.View>
  );
};

const CarouselItem = ({
  item,
  index,
  scrollX,
}: {
  item: string;
  index: number;
  scrollX: Animated.SharedValue<number>;
}) => {
  const { isDark } = useTheme();

  const inputRange = [
    (index - 1) * (IMAGE_WIDTH + IMAGE_GAP),
    index * (IMAGE_WIDTH + IMAGE_GAP),
    (index + 1) * (IMAGE_WIDTH + IMAGE_GAP),
  ];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(
          scrollX.value,
          inputRange,
          [0.88, 1, 0.88],
          Extrapolate.CLAMP
        ),
      },
      {
        translateX: interpolate(
          scrollX.value,
          inputRange,
          [-IMAGE_WIDTH * 0.25, 0, IMAGE_WIDTH * 0.25],
          Extrapolate.CLAMP
        ),
      },
      { perspective: 1200 },
      {
        rotateY: `${interpolate(
          scrollX.value,
          inputRange,
          [-25, 0, 25],
          Extrapolate.CLAMP
        )}deg`,
      },
    ],
    opacity: interpolate(
      scrollX.value,
      inputRange,
      [0.6, 1, 0.6],
      Extrapolate.CLAMP
    ),
  }));

  return (
    <Animated.View
      className={clsx(
        "w-[300px] h-[180px] rounded-3xl overflow-hidden justify-center items-center",
        isDark
          ? "bg-dark-card/30 border border-dark-border/50"
          : "bg-white/40 border border-light-border/30"
      )}
      style={[
        { width: IMAGE_WIDTH, height: IMAGE_HEIGHT },
        animatedStyle,
        getCarouselStyles(),
      ]}
    >
      <Image
        source={{ uri: item }}
        className="w-full h-full"
        resizeMode="cover"
        style={{
          borderRadius: 24,
        }}
      />

      {/* Enhanced gradient overlays */}
      <LinearGradient
        colors={[
          "transparent",
          "rgba(0,0,0,0.1)",
          "rgba(0,0,0,0.4)",
          "rgba(0,0,0,0.8)"
        ]}
        className="absolute bottom-0 w-full h-3/5"
        style={{ borderBottomLeftRadius: 24, borderBottomRightRadius: 24 }}
      />

      {/* Top highlight gradient */}
      <LinearGradient
        colors={[
          isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.15)",
          "transparent"
        ]}
        className="absolute top-0 w-full h-1/4"
        style={{ borderTopLeftRadius: 24, borderTopRightRadius: 24 }}
      />

      {/* Subtle inner border */}
      <View
        className="absolute inset-0 rounded-3xl border border-white/10"
        style={{
          borderRadius: 24,
          pointerEvents: 'none',
        }}
      />
    </Animated.View>
  );
};

export default ImageCarousel;