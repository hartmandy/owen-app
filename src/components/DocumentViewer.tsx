import { useSafeTheme } from '@/src/contexts/SafeThemeContext';
import { typography } from "@/src/constants/typography";
import { VetRecord } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import * as MailComposer from 'expo-mail-composer';
import { PDFViewer } from "./PDFViewer";
import I18n from "@/src/i18n/i18n";

interface DocumentViewerProps {
  document: VetRecord | null;
  visible: boolean;
  onClose: () => void;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export function DocumentViewer({
  document,
  visible,
  onClose,
}: DocumentViewerProps) {
  const { colors } = useSafeTheme();
  const [loading, setLoading] = useState(false);
  const [fileExists, setFileExists] = useState(true);
  
  const styles = getStyles(colors);

  const handleEmail = async () => {
    if (!document || !document.filePath) return;

    setLoading(true);
    try {
      const isEmailAvailable = await MailComposer.isAvailableAsync();
      
      if (!isEmailAvailable) {
        Alert.alert(I18n.t('common.error'), I18n.t('documentViewer.shareNotAvailable'));
        setLoading(false);
        return;
      }

      // Prepare email with attachment
      let attachmentUri = document.filePath;
      let shouldCleanup = false;

      // Download remote files for attachment
      if (document.filePath.startsWith('https://') || document.filePath.startsWith('http://')) {
        const fileExtension = document.originalName?.split('.').pop() || 'pdf';
        const fileName = `${document.originalName || `document.${fileExtension}`}`;
        const localUri = `${FileSystem.cacheDirectory}${fileName}`;
        
        try {
          const downloadResult = await FileSystem.downloadAsync(document.filePath, localUri);
          attachmentUri = downloadResult.uri;
          shouldCleanup = true;
        } catch (downloadError) {
          console.error("Failed to download file for email:", downloadError);
          Alert.alert(I18n.t('common.error'), I18n.t('documentViewer.downloadError'));
          setLoading(false);
          return;
        }
      }

      try {
        await MailComposer.composeAsync({
          subject: document.originalName || 'Document',
          attachments: [attachmentUri],
        });

        // Clean up temporary file
        if (shouldCleanup) {
          setTimeout(() => {
            FileSystem.deleteAsync(attachmentUri, { idempotent: true }).catch(() => {});
          }, 5000);
        }
      } catch (error) {
        console.error("Failed to compose email:", error);
        Alert.alert(I18n.t('common.error'), I18n.t('documentViewer.shareError'));
      }
    } catch (err: any) {
      console.error("Failed to email document:", err);
      Alert.alert(I18n.t('common.error'), I18n.t('documentViewer.shareErrorDescription'));
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!document || !document.filePath) return;

    setLoading(true);
    try {
      await handleDefaultShare();
    } catch (err: any) {
      console.error("Failed to share document:", err);
      Alert.alert(I18n.t('common.error'), I18n.t('documentViewer.shareErrorDescription'));
    } finally {
      setLoading(false);
    }
  };

  const handleDefaultShare = async () => {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert(I18n.t('common.error'), I18n.t('documentViewer.shareNotAvailable'));
      return;
    }

    let shareUri = document!.filePath;
    let shouldCleanup = false;

    // Download remote files for sharing
    if (document!.filePath.startsWith('https://') || document!.filePath.startsWith('http://')) {
      const fileExtension = document!.originalName?.split('.').pop() || 'pdf';
      const fileName = `temp_${Date.now()}.${fileExtension}`;
      const localUri = `${FileSystem.cacheDirectory}${fileName}`;
      
      try {
        const downloadResult = await FileSystem.downloadAsync(document!.filePath, localUri);
        shareUri = downloadResult.uri;
        shouldCleanup = true;
      } catch (downloadError) {
        console.error("Failed to download file for sharing:", downloadError);
        Alert.alert(I18n.t('common.error'), I18n.t('documentViewer.downloadError'));
        return;
      }
    }

    // Verify file exists before sharing
    try {
      const fileInfo = await FileSystem.getInfoAsync(shareUri);
      if (!fileInfo.exists) {
        Alert.alert(I18n.t('common.error'), I18n.t('documentViewer.fileNotFound'));
        return;
      }
    } catch (error) {
      console.error("Error checking file:", error);
    }

    // Determine mime type
    let mimeType = document!.fileType;
    if (!mimeType || mimeType === 'undefined') {
      const ext = (document!.originalName || '').split('.').pop()?.toLowerCase();
      switch (ext) {
        case 'pdf':
          mimeType = 'application/pdf';
          break;
        case 'jpg':
        case 'jpeg':
          mimeType = 'image/jpeg';
          break;
        case 'png':
          mimeType = 'image/png';
          break;
        default:
          mimeType = 'application/octet-stream';
      }
    }

    const shareOptions: any = {
      dialogTitle: `Share ${document!.originalName || document!.fileName}`,
    };

    // Only add mimeType if it's valid
    if (mimeType && mimeType !== 'undefined') {
      shareOptions.mimeType = mimeType;
    }

    await Sharing.shareAsync(shareUri, shareOptions);

    // Clean up temporary file
    if (shouldCleanup) {
      setTimeout(() => {
        FileSystem.deleteAsync(shareUri, { idempotent: true }).catch(() => {});
      }, 5000);
    }
  };

  const isImage = document?.fileType?.startsWith("image/") ?? false;
  const isPDF = document?.fileType === "application/pdf";

  // Check file existence when document changes
  React.useEffect(() => {
    if (!document || !document.filePath) {
      setFileExists(true);
      return;
    }

    // For Firebase Storage URLs (https://), we assume they exist
    // For local files, we can't check existence without fileStorage
    const isFirebaseUrl = document.filePath.startsWith('https://');
    setFileExists(isFirebaseUrl ? true : true);
  }, [document]);

  const renderContent = () => {
    if (!document) return null;

    if (isImage && document.filePath) {
      // Use the file path directly (works for both Firebase URLs and local paths)
      const absolutePath = document.filePath;
      
      if (!fileExists) {
        return (
          <View style={styles.unsupportedContainer}>
            <Ionicons name="alert-circle" size={64} color={colors.textSecondary} />
            <Text style={styles.unsupportedText}>{I18n.t('documentViewer.fileNotFound')}</Text>
            <Text style={styles.unsupportedSubtext}>
              {I18n.t('documentViewer.fileNotFoundDescription')}
            </Text>
          </View>
        );
      }
      
      return (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: absolutePath }}
            style={styles.image}
            resizeMode="contain"
          />
        </View>
      );
    } else if (isPDF && document.filePath) {
      // Use the file path directly (works for both Firebase URLs and local paths)
      const absolutePath = document.filePath;
      
      if (!fileExists) {
        return (
          <View style={styles.unsupportedContainer}>
            <Ionicons name="alert-circle" size={64} color={colors.textSecondary} />
            <Text style={styles.unsupportedText}>{I18n.t('documentViewer.pdfNotFound')}</Text>
            <Text style={styles.unsupportedSubtext}>
              {I18n.t('documentViewer.fileNotFoundDescription')}
            </Text>
          </View>
        );
      }
      
      return (
        <View style={styles.pdfWrapper}>
          <View style={styles.pdfContainer}>
            <PDFViewer source={absolutePath} />
          </View>
          <View style={styles.pdfFallbackHint}>
            <Text style={styles.pdfFallbackText}>
              {I18n.t('documentViewer.pdfFallbackHint')}
            </Text>
          </View>
        </View>
      );
    } else {
      return (
        <View style={styles.unsupportedContainer}>
          <Ionicons name="document" size={64} color={colors.textSecondary} />
          <Text style={styles.unsupportedText}>{I18n.t('documentViewer.previewNotAvailable')}</Text>
          <Text style={styles.unsupportedSubtext}>
            {I18n.t('documentViewer.previewNotAvailableDescription')}
          </Text>
        </View>
      );
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
    >
      <View style={styles.container}>
        <View style={styles.modalContent}>{renderContent()}</View>
        
        <SafeAreaView style={styles.headerSafeArea} pointerEvents="box-none">
          <View style={styles.header} pointerEvents="box-none">
            <TouchableOpacity 
              onPress={onClose} 
              style={styles.headerButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={28} color={colors.white} />
            </TouchableOpacity>

            <View style={styles.headerCenter} pointerEvents="none">
              <Text style={styles.headerTitle} numberOfLines={1}>
                {document?.originalName}
              </Text>
            </View>

            <View style={styles.headerActions} pointerEvents="box-none">
              {Platform.OS === 'ios' && (
                <TouchableOpacity
                  onPress={handleEmail}
                  style={styles.headerButton}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  disabled={loading}
                  activeOpacity={0.7}
                >
                  <Ionicons name="mail" size={24} color={colors.white} />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={handleShare}
                style={styles.headerButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                disabled={loading}
                activeOpacity={0.7}
              >
                <Ionicons name="share" size={24} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.black,
  },
  headerSafeArea: {
    backgroundColor: colors.overlay,
    zIndex: 1000,
    elevation: 1000,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "transparent",
    minHeight: 60,
  },
  headerButton: {
    padding: 14,
    borderRadius: 26,
    backgroundColor: colors.overlay,
    marginHorizontal: 8,
    minWidth: 52,
    minHeight: 52,
    justifyContent: "center",
    alignItems: "center",
  },
  headerCenter: {
    flex: 1,
    marginHorizontal: 16,
  },
  headerTitle: {
    ...typography.styles.body,
    fontFamily: typography.body.semiBold,
    color: colors.white,
    textAlign: "center",
  },
  headerActions: {
    flexDirection: "row",
  },
  modalContent: {
    flex: 1,
    backgroundColor: colors.black,
  },
  imageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: screenWidth,
    height: screenHeight - 200,
  },
  unsupportedContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    backgroundColor: colors.black,
  },
  unsupportedText: {
    ...typography.styles.h4,
    color: colors.white,
    marginTop: 16,
    marginBottom: 8,
  },
  unsupportedSubtext: {
    ...typography.styles.bodySmall,
    color: colors.textSecondary,
    textAlign: "center",
  },
  pdfWrapper: {
    flex: 1,
    width: '100%',
    position: 'relative',
  },
  pdfContainer: {
    flex: 1,
    marginBottom: 60, // Space for the fallback hint
  },
  pdfFallbackHint: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingVertical: 10,
    borderRadius: 20,
    marginHorizontal: 20,
  },
  pdfFallbackText: {
    ...typography.styles.caption,
    color: colors.white,
    textAlign: 'center',
  },
});
