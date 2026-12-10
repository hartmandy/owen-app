import I18n from "@/src/i18n/i18n";
import React from "react";
import { Dimensions, Platform, StyleSheet, Text, View } from "react-native";
import { typography } from "../constants/typography";
import { useSafeTheme } from "../contexts/SafeThemeContext";
import { PDFWebViewer } from "./PDFWebViewer";

// Conditionally import PDF to avoid crashes
let Pdf: any = null;
// eslint-disable-next-line @typescript-eslint/no-require-imports
Pdf = require("react-native-pdf").default;
interface PDFViewerProps {
  source: string;
}

export function PDFViewer({ source }: PDFViewerProps) {
  const { colors } = useSafeTheme();
  const styles = createStyles(colors);
  const [error, setError] = React.useState<string | null>(null);

  // On Android, use WebView for remote URLs to avoid SSL issues
  const isRemoteUrl =
    source.startsWith("http://") || source.startsWith("https://");
  if (Platform.OS === "android" && isRemoteUrl) {
    return <PDFWebViewer source={source} />;
  }

  // Fallback to WebView if PDF library is not available
  if (!Pdf) {
    return <PDFWebViewer source={source} />;
  }

  if (error) {
    return (
      <View style={styles.fallbackContainer}>
        <Text style={styles.fallbackText}>
          {I18n.t("documentViewer.unableToLoadPDF")}
        </Text>
        <Text style={styles.fallbackSubtext}>{error}</Text>
        <Text style={styles.fallbackSubtext}>
          {I18n.t("documentViewer.tryShareButton")}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Pdf
        source={{ uri: source }}
        style={styles.pdf}
        onError={(error: any) => {
          setError(error.message || "Failed to load PDF");
        }}
        enablePaging={true}
        horizontal={false}
        fitPolicy={0}
        minScale={0.5}
        maxScale={3.0}
        scale={1.0}
        spacing={0}
        showsVerticalScrollIndicator={true}
        showsHorizontalScrollIndicator={true}
        trustAllCerts={false}
        // Android-specific: Increase page indicator size
        pageIndicatorContainerStyle={{
          backgroundColor: "rgba(0,0,0,0.8)",
          paddingVertical: Platform.OS === "android" ? 12 : 8,
          paddingHorizontal: Platform.OS === "android" ? 20 : 16,
          borderRadius: 20,
        }}
        pageIndicatorTextStyle={{
          fontSize: Platform.OS === "android" ? 16 : 14,
          color: "#FFFFFF",
          fontWeight: "600",
        }}
        renderActivityIndicator={() => (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>
              {I18n.t("documentViewer.loadingPDF")}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    pdf: {
      flex: 1,
      width: Dimensions.get("window").width,
      height: Dimensions.get("window").height,
    },
    loadingContainer: {
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: [{ translateX: -50 }, { translateY: -10 }],
    },
    loadingText: {
      ...typography.styles.body,
      color: colors.secondary,
    },
    fallbackContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 32,
    },
    fallbackText: {
      ...typography.styles.h4,
      color: colors.white,
      marginBottom: 8,
    },
    fallbackSubtext: {
      ...typography.styles.bodySmall,
      color: "rgba(255, 255, 255, 0.7)",
      textAlign: "center",
    },
  });
