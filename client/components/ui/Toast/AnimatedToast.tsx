// AnimatedToast.tsx
import React, { useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  runOnJS,
  withSpring,
  interpolate,
  Extrapolate,
} from "react-native-reanimated";
import { CheckCircle, XCircle, AlertCircle, Info } from "react-native-feather";
import { getToastPosition, createPlatformShadow } from "@/utils/platformStyles";

// Get screen dimensions
const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Define the Toast types
export type ToastType = "success" | "error" | "info" | "warning";

// Define the Toast props
interface ToastProps {
  visible: boolean;
  type: ToastType;
  message: string;
  duration?: number;
  onHide?: () => void;
}

// Toast component
const AnimatedToast: React.FC<ToastProps> = ({
  visible,
  type,
  message,
  duration = 3000,
  onHide,
}) => {
  // Animation values - initialize with proper fallback values
  const translateY = useSharedValue(-300); // Start much further up
  const progress = useSharedValue(0);
  const scale = useSharedValue(0.9);
  const opacity = useSharedValue(0); // Add opacity animation

  // Timer reference for auto-hide
  const hideTimerRef = useRef<any>(null);

  // Track if the component is mounted
  const [isMounted, setIsMounted] = useState(true);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  // Cleanup function
  const cleanup = () => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  // Handle showing and hiding the toast
  useEffect(() => {
    if (visible) {
      showToast();
    } else {
      hideToast();
    }

    return cleanup;
  }, [visible]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      setIsMounted(false);
      cleanup();
    };
  }, []);

  // Toast color based on type
  const getToastColorStyle = () => {
    switch (type) {
      case "success":
        return styles.successToast;
      case "error":
        return styles.errorToast;
      case "warning":
        return styles.warningToast;
      case "info":
        return styles.infoToast;
      default:
        return styles.infoToast;
    }
  };

  // Get toast icon based on type
  const getToastIcon = () => {
    const iconProps = { width: 24, height: 24, strokeWidth: 2 };
    const iconColor = getIconColor();

    switch (type) {
      case "success":
        return <CheckCircle {...iconProps} color={iconColor} />;
      case "error":
        return <XCircle {...iconProps} color={iconColor} />;
      case "warning":
        return <AlertCircle {...iconProps} color={iconColor} />;
      case "info":
        return <Info {...iconProps} color={iconColor} />;
      default:
        return <Info {...iconProps} color={iconColor} />;
    }
  };

  // Get icon color based on type
  const getIconColor = () => {
    switch (type) {
      case "success":
        return "#15803D"; // green-700
      case "error":
        return "#B91C1C"; // red-700
      case "warning":
        return "#B45309"; // amber-700
      case "info":
        return "#1D4ED8"; // blue-700
      default:
        return "#1D4ED8"; // blue-700
    }
  };

  // Show toast with animation
  const showToast = () => {
    // Only proceed if component is mounted
    if (!isMounted) return;

    // Clear any existing timers
    cleanup();

    setIsAnimatingOut(false);

    // Safely reset and start animations
    try {
      // Reset progress
      progress.value = 0;

      // Start animations with error handling
      opacity.value = withTiming(1, { duration: 300 });
      scale.value = withSequence(
        withTiming(0.95, { duration: 100 }),
        withTiming(1, { duration: 200, easing: Easing.bounce })
      );

      translateY.value = withSpring(0, {
        damping: 15,
        stiffness: 120,
      });

      // Start progress animation with simpler approach
      try {
        progress.value = withTiming(1, {
          duration: duration,
          easing: Easing.linear,
        });
      } catch (error) {
        console.log('Toast progress animation error:', error);
      }

      // Set auto-hide timer
      hideTimerRef.current = setTimeout(() => {
        hideToast();
      }, duration);
    } catch (error) {
      console.log('Toast show animation error:', error);
      // Fallback: just call onHide if animations fail
      if (onHide) {
        setTimeout(onHide, duration);
      }
    }
  };

  // Handle animation completion on JS thread
  const handleAnimationComplete = () => {
    setIsAnimatingOut(false);
    if (onHide) {
      onHide();
    }
  };

  // Hide toast with animation
  const hideToast = () => {
    // Only proceed if component is mounted
    if (!isMounted || isAnimatingOut) return;

    setIsAnimatingOut(true);

    // Clear any existing timers
    cleanup();

    try {
      // Animate out with both opacity and transform
      opacity.value = withTiming(0, { duration: 200 });
      scale.value = withTiming(0.8, { duration: 150 });
      translateY.value = withTiming(
        -300, // Move completely off screen
        {
          duration: 300,
          easing: Easing.out(Easing.cubic),
        },
        (finished) => {
          if (finished && isMounted) {
            // Use proper runOnJS with the function reference
            runOnJS(handleAnimationComplete)();
          }
        }
      );
    } catch (error) {
      console.log('Toast hide animation error:', error);
      // Fallback: just call onHide immediately
      handleAnimationComplete();
    }
  };

  // Component unmount cleanup
  useEffect(() => {
    return () => {
      setIsMounted(false);
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  // Toast container animation style
  const animatedContainerStyle = useAnimatedStyle(() => {
    'worklet';
    try {
      const currentOpacity = opacity.value;
      const currentTranslateY = translateY.value;
      const currentScale = scale.value;

      return {
        transform: [{ translateY: currentTranslateY }, { scale: currentScale }],
        opacity: currentOpacity,
        zIndex: currentOpacity > 0 ? 9999 : -1, // Hide completely when opacity is 0
      };
    } catch (error) {
      // Fallback style if animation fails
      return {
        transform: [{ translateY: visible ? 0 : -300 }, { scale: visible ? 1 : 0.8 }],
        opacity: visible ? 1 : 0,
        zIndex: visible ? 9999 : -1,
      };
    }
  });

  // Progress bar animation style
  const progressBarStyle = useAnimatedStyle(() => {
    'worklet';
    try {
      const currentProgress = progress.value;

      return {
        width: `${currentProgress * 100}%`,
        backgroundColor: "#2563EB", // blue-600
      };
    } catch (error) {
      // Fallback style if animation fails
      return {
        width: "0%",
        backgroundColor: "#2563EB",
      };
    }
  });

  // Handle manual dismiss
  const handleDismiss = () => {
    hideToast();
  };

  return (
    <Animated.View
      style={[
        styles.container,
        animatedContainerStyle,
        !visible && { pointerEvents: 'none' } // Disable touch when not visible
      ]}
    >
      <View style={[styles.toastContainer, getToastColorStyle()]}>
        <View style={styles.iconContainer}>{getToastIcon()}</View>
        <View style={styles.messageContainer}>
          <Text style={styles.messageText} numberOfLines={2}>
            {message}
          </Text>
        </View>
        <TouchableOpacity style={styles.dismissButton} onPress={handleDismiss}>
          <Text style={styles.dismissText}>×</Text>
        </TouchableOpacity>
      </View>
      <Animated.View style={[styles.progressBar, progressBarStyle]} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    ...getToastPosition(),
    left: 16,
    right: 16,
    maxWidth: SCREEN_WIDTH - 32,
    zIndex: 9999,
    borderRadius: 12,
    overflow: "hidden",
    ...createPlatformShadow({
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    }),
  },
  toastContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
  },
  successToast: {
    backgroundColor: "#DCFCE7", // green-100
  },
  errorToast: {
    backgroundColor: "#FEE2E2", // red-100
  },
  warningToast: {
    backgroundColor: "#FEF3C7", // amber-100
  },
  infoToast: {
    backgroundColor: "#DBEAFE", // blue-100
  },
  iconContainer: {
    marginRight: 12,
  },
  messageContainer: {
    flex: 1,
  },
  messageText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151", // gray-700
  },
  dismissButton: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  dismissText: {
    fontSize: 24,
    color: "#6B7280", // gray-500
    fontWeight: "bold",
  },
  progressBar: {
    height: 3,
    backgroundColor: "#2563EB", // blue-600
  },
});

export default AnimatedToast;
