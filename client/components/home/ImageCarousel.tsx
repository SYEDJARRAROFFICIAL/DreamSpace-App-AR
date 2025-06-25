import React, {useEffect, useRef, useState} from "react";
import {
  View,
  Image,
  Dimensions,
  FlatList,
  Pressable,
  Text,
  ScrollView,
} from "react-native";
import {LinearGradient} from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  useAnimatedScrollHandler,
  Extrapolate,
} from "react-native-reanimated";
import {BlurView} from "expo-blur";
import clsx from "clsx";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useTheme} from "@/context/ThemeContext";
import Colors from "@/constants/Colors";
import {useProductStore} from "@/store/productStore";

const {width} = Dimensions.get("window");
const IMAGE_WIDTH = width * 0.75;
const IMAGE_HEIGHT = IMAGE_WIDTH * 0.6;
const IMAGE_GAP = 16;
const VISIBLE_OFFSET = (width - IMAGE_WIDTH) / 2;

interface ImageCarouselProps {
  autoPlay?: boolean;
  interval?: number;
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({
  autoPlay = true,
  interval = 3500,
}) => {
  const {isDark} = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollX = useSharedValue(0);
  const flatListRef = useRef<FlatList>(null);
  const autoPlayRef = useRef<number | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const {products, fetchProducts, isLoading, error} = useProductStore();
  const [carouselImages, setCarouselImages] = useState<string[]>([]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  useEffect(() => {
    const initialize = async () => {
      // console.log("ImageCarousel: Clearing persisted state...");
      await AsyncStorage.removeItem("product-store");
      // console.log("ImageCarousel: Fetching products...");
      fetchProducts("?limit=50&isCarousel=true");
    };
    initialize();
  }, [fetchProducts]);

  useEffect(() => {
    if (products?.length) {
      // console.log("ImageCarousel: Total products:", products.length);
      const carouselProducts = products.filter((p) => {
        const isCarousel = p.isCarousel === true; // Handle string "true"
        // console.log(
        //   `Product ${p.name}: isCarousel=${
        //     p.isCarousel
        //   } (type: ${typeof p.isCarousel})`
        // );
        return isCarousel;
      });
      // console.log("ImageCarousel: Carousel products:", carouselProducts);
      const imgs = carouselProducts
        .map(
          (p) =>
            p.images?.[0]?.url ||
            "https://via.placeholder.com/300x300?text=Fallback"
        )
        .filter((url): url is string => Boolean(url));
      // console.log("ImageCarousel: Carousel images:", imgs);
      setCarouselImages(imgs);
    } else {
      // console.log("ImageCarousel: No products available");
      setCarouselImages([]);
    }
  }, [products]);

  // Sync activeIndex with ref for autoPlay
  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Handle autoPlay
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
      flatListRef.current.scrollToIndex({index, animated: true});
      setActiveIndex(index);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <View
        className="w-full my-5 justify-center items-center"
        style={{height: IMAGE_HEIGHT + 40}}
      >
        <View className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View
        className="w-full my-5 justify-center items-center"
        style={{height: IMAGE_HEIGHT + 40}}
      >
        <Text className="text-red-500">{error}</Text>
        <Pressable onPress={() => fetchProducts("?limit=50")} className="mt-2">
          <Text className="text-primary">Retry</Text>
        </Pressable>
      </View>
    );
  }

  // Empty state
  if (!carouselImages.length) {
    return (
      <View
        className="w-full my-5 justify-center items-center"
        style={{height: IMAGE_HEIGHT + 40}}
      >
        <Text className="text-gray-500">No carousel products available</Text>
      </View>
    );
  }

  return (
    <View className="w-full my-5" style={{height: IMAGE_HEIGHT + 40}}>
      <Animated.FlatList
        ref={flatListRef}
        data={carouselImages}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({item, index}) => (
          <CarouselItem item={item} index={index} scrollX={scrollX} />
        )}
        ItemSeparatorComponent={() => <View style={{width: IMAGE_GAP}} />}
        snapToInterval={IMAGE_WIDTH + IMAGE_GAP}
        snapToAlignment="start"
        decelerationRate="fast"
        initialScrollIndex={0}
        getItemLayout={(_, index) => ({
          length: IMAGE_WIDTH + IMAGE_GAP,
          offset: (IMAGE_WIDTH + IMAGE_GAP) * index,
          index,
        })}
        contentContainerStyle={{paddingLeft: VISIBLE_OFFSET}}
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

      <BlurView
        className={clsx(
          "absolute bottom-4 self-center p-2 rounded-full overflow-hidden",
          isDark ? "bg-[rgba(0,0,0,0.15)]" : "bg-[rgba(255,255,255,0.15)]"
        )}
        intensity={isDark ? 30 : 80}
        tint={isDark ? "dark" : "light"}
        style={{
          shadowColor: isDark ? Colors.dark.text : Colors.light.text,
          shadowOffset: {width: 0, height: 2},
          shadowOpacity: 0.1,
          shadowRadius: 8,
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{paddingHorizontal: 8}}
        >
          <View className="flex-row">
            {carouselImages.map((_, index) => (
              <Pressable
                key={index}
                onPress={() => scrollToIndex(index)}
                className="mx-1.5 active:opacity-70"
              >
                <View className="relative items-center justify-center h-7 w-7">
                  <View
                    className={`
                h-2 rounded-full absolute transition-all duration-300 
                ${activeIndex === index ? "w-6" : "w-2"} 
                ${isDark ? "bg-white/30" : "bg-light-border/30"}
              `}
                  >
                    <Animated.View
                      className={clsx(
                        "absolute inset-0 rounded-full bg-primary shadow-lg shadow-primary/30",
                        activeIndex !== index &&
                          (isDark ? "bg-white/30" : "bg-black/30"),
                        activeIndex !== index && "shadow-transparent"
                      )}
                    />
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </BlurView>
    </View>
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
          [0.85, 1, 0.85],
          Extrapolate.CLAMP
        ),
      },
      {
        translateX: interpolate(
          scrollX.value,
          inputRange,
          [-IMAGE_WIDTH * 0.3, 0, IMAGE_WIDTH * 0.3],
          Extrapolate.CLAMP
        ),
      },
      {perspective: 1000},
      {
        rotateY: `${interpolate(
          scrollX.value,
          inputRange,
          [-30, 0, 30],
          Extrapolate.CLAMP
        )}deg`,
      },
    ],
    opacity: interpolate(
      scrollX.value,
      inputRange,
      [0.5, 1, 0.5],
      Extrapolate.CLAMP
    ),
  }));

  return (
    <Animated.View
      className="w-[300px] h-[180px] bg-white/10 rounded-3xl overflow-hidden justify-center items-center border border-white/15"
      style={[{width: IMAGE_WIDTH, height: IMAGE_HEIGHT}, animatedStyle]}
    >
      <Image
        source={{uri: item}}
        className="w-full h-full"
        resizeMode="cover"
      />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.2)", "rgba(0,0,0,0.8)"]}
        className="absolute bottom-0 w-full h-1/2"
      />
      <LinearGradient
        colors={["rgba(255,255,255,0.1)", "transparent"]}
        className="absolute top-0 w-full h-[20%]"
      />
    </Animated.View>
  );
};

export default ImageCarousel;
