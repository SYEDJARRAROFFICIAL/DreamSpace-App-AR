export const Colors = {
  primary: '#4A9B5E', // --primary: 151 41% 41% - Adjusted to match admin panel
  primaryDark: '#3A7A4D',
  primaryLight: '#6BC77A',
  primaryLighter: '#A3E4B0',
  
  // Enhanced secondary colors
  secondary: '#2D3748',
  secondaryLight: '#4A5568',
  secondaryDark: '#1A202C',
  
  // Accent colors for better UI variety
  accent: {
    blue: '#3B82F6',
    purple: '#8B5CF6',
    orange: '#F59E0B',
    teal: '#14B8A6',
    yellow: '#FCD34D',      // Yellow for stars/ratings
    amber: '#F59E0B',       // Amber for warnings
  },
  
  // Light mode - Enhanced for better UX
  light: {
    text: '#1F2937',          // Softer black for better readability
    background: '#FFFFFF',
    card: '#F9FAFB',          // Slightly warmer white
    cardHover: '#F3F4F6',     // Hover state for cards
    border: '#E5E7EB',        // Softer border
    borderLight: '#F3F4F6',   // Light border for subtle divisions
    notification: '#EF4444',  // Better red for notifications
    secondaryText: '#6B7280', // More accessible gray
    inputBackground: '#F9FAFB',
    inputBorder: '#D1D5DB',
    inputFocus: '#3B82F6',    // Blue focus state
    skeleton: '#E5E7EB',
    skeletonHighlight: '#F3F4F6',
    shadow: 'rgba(0, 0, 0, 0.1)', // Subtle shadow
    overlay: 'rgba(0, 0, 0, 0.5)', // Modal overlay
  },
  
  // Dark mode - Enhanced admin panel alignment with better UX
  dark: {
    text: '#F9FAFB',          // Slightly warmer white for text
    textSecondary: '#E5E7EB', // Secondary text with good contrast
    background: '#0F1419',     // Main background - refined dark navy
    backgroundSecondary: '#1A2332', // Secondary background
    card: '#1E2A3A',          // Enhanced card background with subtle blue tint
    cardHover: '#243447',     // Hover state for interactive cards
    border: '#334155',        // Enhanced border with better visibility
    borderLight: '#475569',   // Light border for subtle divisions
    notification: '#EF4444',  // Consistent red across modes
    secondaryText: '#94A3B8', // Better contrast for secondary text
    inputBackground: '#2A3441', // Enhanced input background
    inputBorder: '#475569',   // Clear input borders
    inputFocus: '#4A9B5E',    // Green focus matching primary
    skeleton: '#334155',      // Skeleton loading color
    skeletonHighlight: '#475569',
    shadow: 'rgba(0, 0, 0, 0.3)', // Stronger shadow for depth
    overlay: 'rgba(0, 0, 0, 0.7)', // Darker modal overlay
  },
  
  // Enhanced semantic colors with consistent branding
  semantic: {
    success: {
      light: '#10B981',     // Modern green
      DEFAULT: '#059669',   // Default success
      dark: '#047857',      // Dark success
      bg: '#D1FAE5',        // Success background
      text: '#065F46',      // Success text
    },
    error: {
      light: '#F87171',     // Light red
      DEFAULT: '#EF4444',   // Default error
      dark: '#DC2626',      // Dark red
      bg: '#FEE2E2',        // Error background
      text: '#991B1B',      // Error text
    },
    warning: {
      light: '#FBBF24',     // Light amber
      DEFAULT: '#F59E0B',   // Default warning
      dark: '#D97706',      // Dark amber
      bg: '#FEF3C7',        // Warning background
      text: '#92400E',      // Warning text
    },
    info: {
      light: '#60A5FA',     // Light blue
      DEFAULT: '#3B82F6',   // Default info
      dark: '#2563EB',      // Dark blue
      bg: '#DBEAFE',        // Info background
      text: '#1E40AF',      // Info text
    },
  },
  
  // Status colors for orders, reviews, etc.
  status: {
    pending: '#F59E0B',     // Amber
    processing: '#3B82F6',  // Blue
    completed: '#10B981',   // Green
    cancelled: '#EF4444',   // Red
    shipped: '#8B5CF6',     // Purple
    delivered: '#059669',   // Dark green
  },
  
  // Enhanced admin panel colors with improved hierarchy
  admin: {
    primary: '#4A9B5E',       // Main brand green
    primaryHover: '#5BAE6E',  // Hover state
    primaryActive: '#3A8A4D', // Active state
    secondary: '#334155',     // Enhanced secondary
    secondaryHover: '#475569', // Secondary hover
    accent: '#3B82F6',        // Blue accent for variety
    accentHover: '#2563EB',   // Accent hover
    destructive: '#EF4444',   // Consistent red
    destructiveHover: '#DC2626', // Destructive hover
    muted: '#64748B',         // Muted text/elements
    popover: '#1E2A3A',       // Popover background
    sidebar: '#0F1419',       // Sidebar background
    sidebarHover: '#1A2332',  // Sidebar item hover
    navigation: '#2A3441',    // Navigation background
  },
  
  // Common utility colors
  common: {
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',
    current: 'currentColor',
    star: '#FCD34D',        // Yellow for star ratings
    starFilled: '#F59E0B',  // Filled star color
    starEmpty: '#D1D5DB',   // Empty star color
    error: '#EF4444',       // Keep error for backward compatibility
    success: '#10B981',     // Keep success for backward compatibility
    warning: '#FCD34D',     // Yellow warning/star color
    info: '#3B82F6',        // Blue info color
  },
  
  // Gradient definitions for modern UI
  gradients: {
    primary: 'linear-gradient(135deg, #4A9B5E 0%, #6BC77A 100%)',
    secondary: 'linear-gradient(135deg, #334155 0%, #475569 100%)',
    card: 'linear-gradient(135deg, #1E2A3A 0%, #243447 100%)',
    hero: 'linear-gradient(135deg, #0F1419 0%, #1A2332 50%, #2A3441 100%)',
  }
};

export default Colors;