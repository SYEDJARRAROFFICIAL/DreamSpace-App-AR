import { Platform, StatusBar } from 'react-native';
import Colors from '@/constants/Colors';

/**
 * Utility functions for Android-responsive platform-specific styles
 */

/**
 * Creates platform-specific shadow/elevation styles
 */
export const createPlatformShadow = (options: {
  shadowColor?: string;
  shadowOffset?: { width: number; height: number };
  shadowOpacity?: number;
  shadowRadius?: number;
  elevation?: number;
}) => {
  const {
    shadowColor = '#000',
    shadowOffset = { width: 0, height: 2 },
    shadowOpacity = 0.25,
    shadowRadius = 4,
    elevation = 4
  } = options;

  return Platform.select({
    ios: {
      shadowColor,
      shadowOffset,
      shadowOpacity,
      shadowRadius,
    },
    android: {
      elevation,
    },
    default: {
      shadowColor,
      shadowOffset,
      shadowOpacity,
      shadowRadius,
    },
  });
};

/**
 * Gets Android-safe status bar height
 */
export const getStatusBarHeight = () => {
  return Platform.OS === 'android' ? 1 : 0;
};

/**
 * Creates platform-specific keyboard avoiding behavior
 */
export const getKeyboardAvoidingProps = () => ({
  behavior: Platform.OS === 'ios' ? 'padding' as const : 'height' as const,
  keyboardVerticalOffset: Platform.OS === 'ios' ? 90 : 0,
});

/**
 * Android-specific safe area padding
 */
export const getAndroidSafeAreaPadding = () => ({
  paddingTop: Platform.OS === 'android' ? getStatusBarHeight() : 0,
});

/**
 * Platform-specific border radius for Android material design
 */
export const getPlatformBorderRadius = (radius: number) => {
  return Platform.OS === 'android' ? Math.min(radius, 16) : radius;
};

/**
 * Creates Android-optimized StatusBar configuration
 */
export const getStatusBarConfig = (isDark: boolean) => ({
  barStyle: (isDark ? 'light-content' : 'dark-content') as 'light-content' | 'dark-content',
  backgroundColor: Platform.OS === 'android' ? 'transparent' : undefined,
  translucent: Platform.OS === 'android',
});

/**
 * Android-specific toast positioning
 * Note: When using SafeAreaView, we don't need additional status bar height
 */
export const getToastPosition = () => ({
  top: Platform.OS === 'android' ? 40 : 40,
});

/**
 * Creates platform-specific backdrop overlay
 */
export const createBackdropOverlay = (isDark: boolean) => {
  return Platform.OS === 'android' 
    ? {
        backgroundColor: isDark ? 'rgba(0, 0, 0, 0.7)' : 'rgba(0, 0, 0, 0.5)',
        zIndex: 999,
      }
    : {};
};

/**
 * Android-specific header padding with status bar consideration
 * Note: When using SafeAreaView, we don't need additional status bar height
 */
export const getHeaderPadding = () => ({
  paddingTop: Platform.OS === 'android' ? 8 : 16,
});

/**
 * Creates Android-responsive sidebar styles
 */
export const getSidebarStyles = (isDark: boolean) => ({
  ...createPlatformShadow({
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 16,
  }),
  ...(Platform.OS === 'android' && {
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
  }),
  zIndex: Platform.OS === 'android' ? 1000 : 1000,
});

/**
 * Android hardware back button handler
 */
export const createAndroidBackHandler = (onBack: () => void) => {
  if (Platform.OS === 'android') {
    const { BackHandler } = require('react-native');
    return BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true; // Prevent default behavior
    });
  }
  return null;
};

/**
 * Platform-specific input field styles
 */
export const getInputFieldStyles = (focused: boolean, isDark: boolean) => ({
  height: 58,
  ...createPlatformShadow({
    shadowColor: focused ? Colors.primary : 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: focused ? 3 : 0,
  }),
});

/**
 * Android-optimized bottom tab bar styles
 */
export const getBottomTabBarStyles = (isDark: boolean) => ({
  backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
  borderTopWidth: Platform.OS === 'android' ? 0 : 1,
  borderTopColor: isDark ? Colors.dark.border : Colors.light.border,
  ...createPlatformShadow({
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  }),
});

/**
 * Android-safe image carousel styles
 */
export const getCarouselStyles = () => ({
  ...createPlatformShadow({
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  }),
});

/**
 * Platform-specific modal styles
 */
export const getModalStyles = () => ({
  ...Platform.select({
    android: {
      statusBarTranslucent: true,
    },
    default: {},
  }),
});
