/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Primary brand colors
        primary: {
          DEFAULT: "#4A9B5E",
          dark: "#3A7A4D",
          light: "#6BC77A",
          lighter: "#A3E4B0",
        },

        // Secondary colors
        secondary: {
          DEFAULT: "#2D3748",
          light: "#4A5568",
          dark: "#1A202C",
        },

        // Accent colors for variety
        accent: {
          blue: "#3B82F6",
          purple: "#8B5CF6",
          orange: "#F59E0B",
          teal: "#14B8A6",
          yellow: "#FCD34D",
          amber: "#F59E0B",
        },

        // Enhanced Light Mode Colors
        light: {
          text: "#1F2937",
          background: "#FFFFFF",
          card: "#F9FAFB",
          "card-hover": "#F3F4F6",
          border: "#E5E7EB",
          "border-light": "#F3F4F6",
          notification: "#EF4444",
          "secondary-text": "#6B7280",
          "input-bg": "#F9FAFB",
          "input-border": "#D1D5DB",
          "input-focus": "#3B82F6",
          skeleton: "#E5E7EB",
          "skeleton-highlight": "#F3F4F6",
        },

        // Enhanced Dark Mode Colors
        dark: {
          text: "#F9FAFB",
          "text-secondary": "#E5E7EB",
          background: "#0F1419",
          "background-secondary": "#1A2332",
          card: "#1E2A3A",
          "card-hover": "#243447",
          border: "#334155",
          "border-light": "#475569",
          notification: "#EF4444",
          "secondary-text": "#94A3B8",
          "input-bg": "#2A3441",
          "input-border": "#475569",
          "input-focus": "#4A9B5E",
          skeleton: "#334155",
          "skeleton-highlight": "#475569",
        },

        // Semantic colors
        success: {
          light: "#10B981",
          DEFAULT: "#059669",
          dark: "#047857",
          bg: "#D1FAE5",
          text: "#065F46",
        },
        error: {
          light: "#F87171",
          DEFAULT: "#EF4444",
          dark: "#DC2626",
          bg: "#FEE2E2",
          text: "#991B1B",
        },
        warning: {
          light: "#FBBF24",
          DEFAULT: "#F59E0B",
          dark: "#D97706",
          bg: "#FEF3C7",
          text: "#92400E",
        },
        info: {
          light: "#60A5FA",
          DEFAULT: "#3B82F6",
          dark: "#2563EB",
          bg: "#DBEAFE",
          text: "#1E40AF",
        },

        // Status colors
        status: {
          pending: "#F59E0B",
          processing: "#3B82F6",
          completed: "#10B981",
          cancelled: "#EF4444",
          shipped: "#8B5CF6",
          delivered: "#059669",
        },

        // Enhanced admin colors
        admin: {
          primary: "#4A9B5E",
          "primary-hover": "#5BAE6E",
          "primary-active": "#3A8A4D",
          secondary: "#334155",
          "secondary-hover": "#475569",
          accent: "#3B82F6",
          "accent-hover": "#2563EB",
          destructive: "#EF4444",
          "destructive-hover": "#DC2626",
          muted: "#64748B",
          popover: "#1E2A3A",
          sidebar: "#0F1419",
          "sidebar-hover": "#1A2332",
          navigation: "#2A3441",
        },

        // Common colors
        common: {
          white: "#FFFFFF",
          black: "#000000",
          star: "#FCD34D",
          "star-filled": "#F59E0B",
          "star-empty": "#D1D5DB",
          error: "#EF4444",
          success: "#10B981",
          warning: "#FCD34D",
          info: "#3B82F6",
        },
      },
    },
    plugins: [],
  },
};
