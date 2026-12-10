import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { typography } from "../constants/typography";
import { useSafeTheme } from "../contexts/SafeThemeContext";
import I18n from "@/src/i18n/i18n";

interface PDFWebViewerProps {
  source: string;
}

export function PDFWebViewer({ source }: PDFWebViewerProps) {
  const { colors } = useSafeTheme();
  const styles = createStyles(colors);

  // For local files, we need to use a different approach
  const isLocalFile = source.startsWith("file://");

  if (isLocalFile) {
    // For local files, we can't directly display them in WebView
    // We would need to convert to base64 or use a server
    return (
      <View style={styles.fallbackContainer}>
        <Text style={styles.fallbackText}>{I18n.t('documentViewer.localPDFPreview')}</Text>
        <Text style={styles.fallbackSubtext}>
          {I18n.t('documentViewer.useShareToView')}
        </Text>
      </View>
    );
  }

  // For remote URLs, we can use Google Docs viewer
  const pdfUrl = encodeURIComponent(source);
  const googleDocsUrl = `https://docs.google.com/gview?embedded=true&url=${pdfUrl}`;

  return (
    <WebView
      source={{ uri: googleDocsUrl }}
      style={styles.webview}
      startInLoadingState={true}
      renderLoading={() => (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{I18n.t('documentViewer.loadingPDF')}</Text>
        </View>
      )}
      onError={(error) => {
        console.error("WebView error:", error);
      }}
    />
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    webview: {
      flex: 1,
    },
    loadingContainer: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.black,
    },
    loadingText: {
      ...typography.styles.body,
      color: colors.white,
      marginTop: 16,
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
