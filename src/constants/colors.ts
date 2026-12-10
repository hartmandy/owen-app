/**
 * Centralized color system for the Owen app
 * All colors used throughout the app should be defined here
 */

// Light theme colors
export const lightColors = {
  // Brand colors
  primary: "#37393B", // Dark gray - primary brand color
  secondary: "#6B7280", // Medium gray - secondary brand color
  accent: "#907A6C", // Light brown - accent brand color

  // Extended Brand Palette
  primaryLight: "#4B4D4F", // Lighter version of primary
  primaryDark: "#2A2C2E", // Darker version of primary
  accentLight: "#A89486", // Lighter version of accent
  accentDark: "#786552", // Darker version of accent

  // Semantic colors
  success: "#10B981", // Green for success states
  warning: "#F59E0B", // Orange for warnings
  error: "#DC2626", // Red for errors
  info: "#3B82F6", // Blue for information

  // Background colors
  background: "#FFFFFF", // Main background
  backgroundSecondary: "#F9FAFB", // Secondary background
  backgroundTertiary: "#F3F4F6", // Tertiary background
  overlay: "rgba(0, 0, 0, 0.5)", // Modal overlay

  // Text colors
  text: "#37393B", // Primary text (same as brand primary)
  textSecondary: "#6B7280", // Secondary text (same as brand secondary)
  textTertiary: "#9CA3AF", // Tertiary text
  textInverse: "#FFFFFF", // Text on dark backgrounds
  textOnAccent: "#FFFFFF", // Text on accent color backgrounds
  textPlaceholder: "#9CA3AF", // Placeholder text

  // Border colors
  border: "#E5E7EB", // Default border
  borderLight: "#F3F4F6", // Light border
  borderDark: "#D1D5DB", // Darker border
  borderFocus: "#907A6C", // Focused input border (accent)

  // Interactive colors
  buttonPrimary: "#37393B", // Primary button background
  buttonPrimaryHover: "#2A2C2E", // Primary button hover
  buttonSecondary: "#F3F4F6", // Secondary button background
  buttonSecondaryHover: "#E5E7EB", // Secondary button hover
  buttonDisabled: "#E5E7EB", // Disabled button background
  buttonTextDisabled: "#9CA3AF", // Disabled button text

  // Input colors
  inputBackground: "#FFFFFF", // Input background
  inputBorder: "#E5E7EB", // Input border
  inputBorderFocus: "#907A6C", // Input border when focused
  inputBorderError: "#DC2626", // Input border when error

  // Reminder Type colors (matching existing design)
  reminderVet: "#DC2626", // Red for vet appointments
  reminderMedication: "#059669", // Green for medication
  reminderFleaTick: "#D97706", // Orange for flea & tick
  reminderGrooming: "#7C3AED", // Purple for grooming
  reminderVaccination: "#2563EB", // Blue for vaccination
  reminderBirthday: "#F59E0B", // Orange for birthday
  reminderOther: "#6B7280", // Gray for other

  // Status colors
  statusOverdue: "#DC2626", // Overdue items
  statusUpcoming: "#059669", // Upcoming items
  statusCompleted: "#10B981", // Completed items

  // Utility colors
  transparent: "transparent",
  white: "#FFFFFF",
  black: "#000000",
} as const;

// Dark theme colors with high contrast for accessibility
export const darkColors = {
  // Brand colors - high contrast versions
  primary: "#FFFFFF", // White text on dark backgrounds
  secondary: "#B0B0B0", // Light gray for secondary text
  accent: "#E8E1DB", // Light beige - accent brand color for dark mode

  // Extended Brand Palette
  primaryLight: "#E0E0E0", // Lighter gray
  primaryDark: "#FFFFFF", // Pure white for highest contrast
  accentLight: "#F2EDE8", // Lighter beige
  accentDark: "#D4CABE", // Darker beige

  // Semantic colors - high contrast
  success: "#00FF88", // Bright green
  warning: "#FFB800", // Bright orange
  error: "#FF4444", // Bright red
  info: "#0099FF", // Bright blue

  // Background colors - true black/white contrast
  background: "#000000", // Pure black background
  backgroundSecondary: "#1A1A1A", // Very dark gray
  backgroundTertiary: "#2D2D2D", // Dark gray
  overlay: "rgba(0, 0, 0, 0.8)", // Darker overlay

  // Text colors - white on black for maximum contrast
  text: "#FFFFFF", // Pure white text
  textSecondary: "#B0B0B0", // Light gray for secondary text
  textTertiary: "#808080", // Medium gray for tertiary text
  textInverse: "#000000", // Black text on light backgrounds
  textOnAccent: "#000000", // Black text on accent color backgrounds
  textPlaceholder: "#808080", // Medium gray for placeholders

  // Border colors - visible on dark backgrounds
  border: "#404040", // Dark gray borders
  borderLight: "#2D2D2D", // Lighter dark borders
  borderDark: "#595959", // More visible borders
  borderFocus: "#E8E1DB", // Light beige for focus

  // Interactive colors - high contrast
  buttonPrimary: "#FFFFFF", // White buttons
  buttonPrimaryHover: "#E0E0E0", // Light gray hover
  buttonSecondary: "#2D2D2D", // Dark gray buttons
  buttonSecondaryHover: "#404040", // Lighter dark hover
  buttonDisabled: "#404040", // Disabled state
  buttonTextDisabled: "#808080", // Disabled text

  // Input colors - high contrast
  inputBackground: "#1A1A1A", // Very dark input background
  inputBorder: "#404040", // Dark border
  inputBorderFocus: "#E8E1DB", // Light beige focus
  inputBorderError: "#FF4444", // Bright red error

  // Reminder Type colors - bright versions for dark mode
  reminderVet: "#FF6666", // Bright red
  reminderMedication: "#00FF88", // Bright green
  reminderFleaTick: "#FFB800", // Bright orange
  reminderGrooming: "#BB88FF", // Bright purple
  reminderVaccination: "#0099FF", // Bright blue
  reminderBirthday: "#FFB800", // Bright orange for birthday
  reminderOther: "#B0B0B0", // Light gray

  // Status colors - bright versions
  statusOverdue: "#FF4444", // Bright red
  statusUpcoming: "#00FF88", // Bright green
  statusCompleted: "#00FF88", // Bright green

  // Utility colors
  transparent: "transparent",
  white: "#FFFFFF",
  black: "#000000",
} as const;

// Default to light theme
export const colors = lightColors;

// Ensure colors is always available during module initialization
if (typeof global !== "undefined") {
  (global as any).colors = lightColors;
}

// Type for color keys (for TypeScript safety)
export type ColorKey = keyof typeof lightColors;
export type Theme = "light" | "dark";

// Helper function to get colors based on theme
export const getThemeColors = (theme: Theme) => {
  return theme === "dark" ? darkColors : lightColors;
};

// Helper function to get color with opacity
export const getColorWithOpacity = (color: string, opacity: number): string => {
  // Handle hex colors
  if (color.startsWith("#")) {
    const hex = color.replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }

  // Handle rgba colors
  if (color.startsWith("rgba")) {
    return color.replace(/[\d\.]+\)$/g, `${opacity})`);
  }

  // Handle rgb colors
  if (color.startsWith("rgb")) {
    return color.replace("rgb", "rgba").replace(")", `, ${opacity})`);
  }

  return color;
};

// Legacy export for backward compatibility
export const getcolorWithOpacity = getColorWithOpacity;
