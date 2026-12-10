import { Theme, getThemeColors, lightColors } from "@/src/constants/colors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useColorScheme } from "react-native";

interface ThemeContextType {
  theme: Theme;
  colors: ReturnType<typeof getThemeColors>;
  isDark: boolean;
  toggleTheme: () => void;
  setSystemTheme: () => void;
  isSystemTheme: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = "@theme_preference";
const SYSTEM_THEME_KEY = "@use_system_theme";

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [theme, setTheme] = useState<Theme>("light");
  const [isSystemTheme, setIsSystemTheme] = useState(true);

  const loadThemePreference = useCallback(async () => {
    try {
      const [savedTheme, savedSystemPref] = await Promise.all([
        AsyncStorage.getItem(THEME_STORAGE_KEY),
        AsyncStorage.getItem(SYSTEM_THEME_KEY),
      ]);

      const useSystemTheme =
        savedSystemPref !== null ? JSON.parse(savedSystemPref) : true;
      setIsSystemTheme(useSystemTheme);

      if (useSystemTheme) {
        // Use system theme
        const systemTheme = systemColorScheme === "dark" ? "dark" : "light";
        setTheme(systemTheme);
      } else if (savedTheme) {
        // Use saved manual theme
        setTheme(savedTheme as Theme);
      }
    } catch (error) {
      console.error("Error loading theme preference:", error);
      // Default to system theme on error
      const systemTheme = systemColorScheme === "dark" ? "dark" : "light";
      setTheme(systemTheme);
    }
  }, [systemColorScheme]);

  // Load theme preference from storage
  useEffect(() => {
    loadThemePreference();
  }, [loadThemePreference]);

  // Update theme when system color scheme changes (if using system theme)
  useEffect(() => {
    if (isSystemTheme && systemColorScheme) {
      const newTheme = systemColorScheme === "dark" ? "dark" : "light";
      if (newTheme !== theme) {
        setTheme(newTheme);
      }
    }
  }, [systemColorScheme, isSystemTheme, theme]);

  const toggleTheme = async () => {
    try {
      const newTheme = theme === "light" ? "dark" : "light";
      setTheme(newTheme);
      setIsSystemTheme(false);

      await Promise.all([
        AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme),
        AsyncStorage.setItem(SYSTEM_THEME_KEY, JSON.stringify(false)),
      ]);
    } catch (error) {
      console.error("Error saving theme preference:", error);
    }
  };

  const setSystemTheme = async () => {
    try {
      setIsSystemTheme(true);
      const systemTheme = systemColorScheme === "dark" ? "dark" : "light";
      setTheme(systemTheme);

      await AsyncStorage.setItem(SYSTEM_THEME_KEY, JSON.stringify(true));
    } catch (error) {
      console.error("Error setting system theme:", error);
    }
  };

  const value: ThemeContextType = {
    theme,
    colors: getThemeColors(theme),
    isDark: theme === "dark",
    toggleTheme,
    setSystemTheme,
    isSystemTheme,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    // Provide a fallback for cases where ThemeProvider isn't available yet
    console.warn(
      "useTheme called outside of ThemeProvider, using light theme fallback"
    );
    return {
      theme: "light",
      colors: lightColors,
      isDark: false,
      toggleTheme: () =>
        console.warn("toggleTheme called outside ThemeProvider"),
      setSystemTheme: () =>
        console.warn("setSystemTheme called outside ThemeProvider"),
      isSystemTheme: true,
    };
  }
  return context;
}

// Hook for accessibility-friendly theme detection
export function useAccessibleTheme() {
  const { theme, colors, isDark } = useTheme();

  return {
    theme,
    colors,
    isDark,
    // High contrast text colors for accessibility
    primaryText: colors.text,
    secondaryText: colors.textSecondary,
    backgroundColor: colors.background,
    surfaceColor: colors.backgroundSecondary,
    borderColor: colors.border,
    focusColor: colors.borderFocus,
    // Ensure minimum contrast ratios
    getAccessibleTextColor: (background: string) => {
      // Simple logic - can be enhanced with actual contrast calculation
      return isDark ? colors.text : colors.text;
    },
  };
}
