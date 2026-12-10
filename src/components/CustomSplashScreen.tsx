import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import React from "react";
import { StyleSheet, View } from "react-native";
import { PawLoadingIndicator } from "./PawLoadingIndicator";

export function CustomSplashScreen() {
  const { colors } = useSafeTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={styles.loadingContainer}>
          <PawLoadingIndicator size="large" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 32,
  },
  title: {
    ...typography.styles.h1,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    ...typography.styles.body,
    textAlign: "center",
    marginBottom: 48,
  },
  loadingContainer: {
    marginTop: 24,
  },
});
