import type { useSafeTheme } from "@/src/contexts/SafeThemeContext";

export type ThemeColors = ReturnType<typeof useSafeTheme>["colors"];
