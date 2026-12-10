import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useColorScheme } from 'react-native';

// Define colors directly here to avoid import issues
const lightColors = {
  // Brand colors
  primary: "#37393B",
  secondary: "#6B7280",
  accent: "#907A6C",
  // Extended Brand Palette
  primaryLight: "#4B4D4F",
  primaryDark: "#2A2C2E",
  accentLight: "#A89486",
  accentDark: "#786552",
  // Semantic colors
  success: "#10B981",
  successBackground: "#ECFDF5",
  successDark: "#065F46",
  warning: "#F59E0B", 
  error: "#DC2626",
  info: "#3B82F6",
  // Background colors
  background: "#FFFFFF",
  backgroundSecondary: "#F9FAFB",
  backgroundTertiary: "#F3F4F6",
  cardBackground: "#FFFFFF",
  overlay: "rgba(0, 0, 0, 0.5)",
  // Text colors
  text: "#37393B",
  textSecondary: "#6B7280",
  textTertiary: "#9CA3AF",
  textInverse: "#FFFFFF",
  textOnAccent: "#FFFFFF",
  textPlaceholder: "#9CA3AF",
  // Border colors
  border: "#E5E7EB",
  borderLight: "#F3F4F6",
  borderDark: "#D1D5DB",
  borderFocus: "#907A6C",
  // Interactive colors
  buttonPrimary: "#37393B",
  buttonPrimaryHover: "#2A2C2E",
  buttonSecondary: "#F3F4F6",
  buttonSecondaryHover: "#E5E7EB",
  buttonDisabled: "#E5E7EB",
  buttonTextDisabled: "#9CA3AF",
  // Input colors
  inputBackground: "#FFFFFF",
  inputBorder: "#E5E7EB",
  inputBorderFocus: "#907A6C",
  inputBorderError: "#DC2626",
  // Reminder Type colors
  reminderVet: "#DC2626",
  reminderMedication: "#059669",
  reminderFleaTick: "#D97706",
  reminderGrooming: "#7C3AED",
  reminderVaccination: "#2563EB",
  reminderBirthday: "#F59E0B",
  reminderOther: "#6B7280",
  // Status colors
  statusOverdue: "#DC2626",
  statusUpcoming: "#059669",
  statusCompleted: "#10B981",
  // Utility colors
  transparent: "transparent",
  white: "#FFFFFF",
  black: "#000000",
} as const;

const darkColors = {
  // Brand colors - high contrast versions
  primary: "#FFFFFF",
  secondary: "#B0B0B0",
  accent: "#E8E1DB",
  // Extended Brand Palette
  primaryLight: "#E0E0E0",
  primaryDark: "#FFFFFF",
  accentLight: "#F2EDE8",
  accentDark: "#D4CABE",
  // Semantic colors - high contrast
  success: "#00FF88",
  successBackground: "#1A2E26",
  successDark: "#B8E6D0",
  warning: "#FFB800",
  error: "#FF4444",
  info: "#0099FF",
  // Background colors - true black/white contrast
  background: "#000000",
  backgroundSecondary: "#1A1A1A",
  backgroundTertiary: "#2D2D2D",
  cardBackground: "#1A1A1A",
  overlay: "rgba(0, 0, 0, 0.8)",
  // Text colors - white on black for maximum contrast
  text: "#FFFFFF",
  textSecondary: "#B0B0B0",
  textTertiary: "#808080",
  textInverse: "#000000",
  textOnAccent: "#000000",
  textPlaceholder: "#808080",
  // Border colors - visible on dark backgrounds
  border: "#404040",
  borderLight: "#2D2D2D",
  borderDark: "#595959",
  borderFocus: "#E8E1DB",
  // Interactive colors - high contrast
  buttonPrimary: "#FFFFFF",
  buttonPrimaryHover: "#E0E0E0",
  buttonSecondary: "#2D2D2D",
  buttonSecondaryHover: "#404040",
  buttonDisabled: "#404040",
  buttonTextDisabled: "#808080",
  // Input colors - high contrast
  inputBackground: "#1A1A1A",
  inputBorder: "#404040",
  inputBorderFocus: "#E8E1DB",
  inputBorderError: "#FF4444",
  // Reminder Type colors - bright versions for dark mode
  reminderVet: "#FF6666",
  reminderMedication: "#00FF88",
  reminderFleaTick: "#FFB800",
  reminderGrooming: "#BB88FF",
  reminderVaccination: "#B0B0B0",
  reminderBirthday: "#FFB800",
  reminderOther: "#B0B0B0",
  // Status colors - bright versions
  statusOverdue: "#FF4444",
  statusUpcoming: "#00FF88",
  statusCompleted: "#00FF88",
  // Utility colors
  transparent: "transparent",
  white: "#FFFFFF",
  black: "#000000",
} as const;

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  colors: typeof lightColors | typeof darkColors;
  isDark: boolean;
  toggleTheme: () => void;
  setSystemTheme: () => void;
  isSystemTheme: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@theme_preference';
const SYSTEM_THEME_KEY = '@use_system_theme';

interface ThemeProviderProps {
  children: ReactNode;
}

export function SafeThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [theme, setTheme] = useState<Theme>('light');
  const [isSystemTheme, setIsSystemTheme] = useState(true);

  // Load theme preference from storage
  useEffect(() => {
    const loadThemePreference = async () => {
      try {
        const [savedTheme, savedSystemPref] = await Promise.all([
          AsyncStorage.getItem(THEME_STORAGE_KEY),
          AsyncStorage.getItem(SYSTEM_THEME_KEY),
        ]);

        const useSystemTheme = savedSystemPref !== null ? JSON.parse(savedSystemPref) : true;
        setIsSystemTheme(useSystemTheme);

        if (useSystemTheme) {
          const systemTheme = systemColorScheme === 'dark' ? 'dark' : 'light';
          setTheme(systemTheme);
        } else if (savedTheme) {
          setTheme(savedTheme as Theme);
        }
      } catch (error) {
        console.error('Error loading theme preference:', error);
        const systemTheme = systemColorScheme === 'dark' ? 'dark' : 'light';
        setTheme(systemTheme);
      }
    };

    loadThemePreference();
  }, [systemColorScheme]);

  // Update theme when system color scheme changes (if using system theme)
  useEffect(() => {
    if (isSystemTheme && systemColorScheme) {
      const newTheme = systemColorScheme === 'dark' ? 'dark' : 'light';
      if (newTheme !== theme) {
        setTheme(newTheme);
      }
    }
  }, [systemColorScheme, isSystemTheme, theme]);

  const toggleTheme = async () => {
    try {
      const newTheme = theme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
      setIsSystemTheme(false);
      
      await Promise.all([
        AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme),
        AsyncStorage.setItem(SYSTEM_THEME_KEY, JSON.stringify(false)),
      ]);
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  const setSystemTheme = async () => {
    try {
      setIsSystemTheme(true);
      const systemTheme = systemColorScheme === 'dark' ? 'dark' : 'light';
      setTheme(systemTheme);
      
      await AsyncStorage.setItem(SYSTEM_THEME_KEY, JSON.stringify(true));
    } catch (error) {
      console.error('Error setting system theme:', error);
    }
  };

  const colors = theme === 'dark' ? darkColors : lightColors;

  const value: ThemeContextType = {
    theme,
    colors,
    isDark: theme === 'dark',
    toggleTheme,
    setSystemTheme,
    isSystemTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useSafeTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    // Always provide a fallback with light colors
    return {
      theme: 'light' as Theme,
      colors: lightColors,
      isDark: false,
      toggleTheme: () => {},
      setSystemTheme: () => {},
      isSystemTheme: true,
    };
  }
  return context;
}