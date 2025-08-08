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
        style={{
          width: '100%',
          marginVertical: 24,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 24,
          paddingVertical: 32,
          marginHorizontal: 16,
          borderRadius: 16,
          borderWidth: 1,
          backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#fef2f2',
          borderColor: isDark ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.3)',
          height: IMAGE_HEIGHT + 60,
        }}
      >
        <View style={{ alignItems: 'center' }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            marginBottom: 8,
            color: isDark ? '#fca5a5' : '#dc2626',
          }}>
            Failed to load carousel
          </Text>
          <Text style={{
            textAlign: 'center',
            marginBottom: 16,
            color: isDark ? 'rgba(252, 165, 165, 0.8)' : 'rgba(239, 68, 68, 0.8)',
          }}>
            {error}
          </Text>
          <Pressable
            onPress={() => fetchProducts("?limit=50")}
            style={{
              paddingHorizontal: 24,
              paddingVertical: 12,
              borderRadius: 12,
              backgroundColor: isDark ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.1)',
              borderWidth: 1,
              borderColor: isDark ? 'rgba(239, 68, 68, 0.3)' : 'rgba(239, 68, 68, 0.2)',
            }}
          >
            <Text style={{
              fontWeight: '600',
              color: isDark ? '#fca5a5' : '#dc2626',
            }}>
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
        style={{
          width: '100%',
          marginVertical: 24,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 24,
          paddingVertical: 32,
          marginHorizontal: 16,
          borderRadius: 16,
          borderWidth: 1,
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
          height: IMAGE_HEIGHT + 60,
        }}
      >
        <View style={{ alignItems: 'center' }}>
          <View style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            marginBottom: 16,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
          }}>
            <View style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
            }} />
          </View>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            marginBottom: 8,
            color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.7)',
          }}>
            No carousel content
          </Text>
          <Text style={{
            textAlign: 'center',
            color: isDark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
          }}>
            No featured products available for display
          </Text>
        </View>
      </View>
    );
  }

  return (
    <Animated.View
      style={[
        {
          width: '100%',
          marginVertical: 24,
          height: IMAGE_HEIGHT + 50,
        },
        carouselAnimatedStyle
      ]}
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
        style={{
          position: 'absolute',
          bottom: 16,
          alignSelf: 'center',
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 12,
          overflow: 'hidden',
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.95)',
          shadowColor: isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.12)',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 1,
          shadowRadius: 6,
          elevation: 6,
          borderWidth: isDark ? 1 : 0.5,
          borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
        }}
        intensity={isDark ? 50 : 95}
        tint={isDark ? "dark" : "light"}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 4 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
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
        style={{
          marginHorizontal: 3,
          padding: 6,
          opacity: 1,
        }}
      >
        <Animated.View
          style={[
            {
              borderRadius: 6,
              width: isActive ? 20 : 6,
              height: 6,
              backgroundColor: isActive
                ? Colors.primary
                : isDark
                  ? 'rgba(148, 163, 184, 0.5)'
                  : 'rgba(107, 114, 128, 0.4)',
              shadowColor: isActive ? Colors.primary : 'transparent',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: isActive ? 0.3 : 0,
              shadowRadius: 2,
              elevation: isActive ? 2 : 0,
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
      style={[
        {
          width: IMAGE_WIDTH,
          height: IMAGE_HEIGHT,
          borderRadius: 24,
          overflow: 'hidden',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.4)',
          borderWidth: 1,
          borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        },
        animatedStyle,
        getCarouselStyles(),
      ]}
    >
      <Image
        source={{ uri: item }}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 24,
        }}
        resizeMode="cover"
      />

      {/* Enhanced gradient overlays */}
      <LinearGradient
        colors={[
          "transparent",
          "rgba(0,0,0,0.1)",
          "rgba(0,0,0,0.4)",
          "rgba(0,0,0,0.8)"
        ]}
        style={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          height: '60%',
          borderBottomLeftRadius: 24,
          borderBottomRightRadius: 24,
        }}
      />

      {/* Top highlight gradient */}
      <LinearGradient
        colors={[
          isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.15)",
          "transparent"
        ]}
        style={{
          position: 'absolute',
          top: 0,
          width: '100%',
          height: '25%',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
        }}
      />

      {/* Subtle inner border */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.1)',
          pointerEvents: 'none',
        }}
      />
    </Animated.View>
  );
};

export default ImageCarousel;