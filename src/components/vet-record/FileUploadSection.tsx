import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import React, { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface FileUploadSectionProps {
  selectedFile: DocumentPicker.DocumentPickerResult | null;
  onFileSelect: (file: DocumentPicker.DocumentPickerResult) => void;
  onFileRemove: () => void;
}

export function FileUploadSection({
  selectedFile,
  onFileSelect,
  onFileRemove,
}: FileUploadSectionProps) {
  const { colors } = useSafeTheme();
  const styles = createStyles(colors);
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);
  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "image/png",
          "image/jpeg",
          "image/jpg",
          "image/heic",
          "image/heif",
        ],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets[0]) {
        onFileSelect(result);
      }
    } catch (error) {
      console.error("Document picker error:", error);
      Alert.alert(I18n.t("common.error"), I18n.t("vetRecords.form.pickDocumentError"));
    }
  };

  const handleTakePhoto = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          I18n.t("vetRecords.form.permissionDenied"),
          I18n.t("vetRecords.form.cameraPermissionRequired")
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: "images",
        allowsEditing: false,
        quality: 0.8,
        // Configure for Android photo picker compatibility
        selectionLimit: 1,
      });

      if (!result.canceled && result.assets[0]) {
        // Convert ImagePicker result to DocumentPicker format
        const asset = result.assets[0];
        
        // Get actual file info for proper size and validation
        let fileSize = 0;
        try {
          const fileInfo = await FileSystem.getInfoAsync(asset.uri);
          if (fileInfo.exists && 'size' in fileInfo) {
            fileSize = fileInfo.size || 0;
          }
        } catch (error) {
          console.warn('Could not get file size for camera photo:', error);
        }
        
        const documentResult: DocumentPicker.DocumentPickerResult = {
          canceled: false,
          assets: [
            {
              uri: asset.uri,
              name: `photo_${Date.now()}.jpg`,
              size: fileSize,
              mimeType: "image/jpeg",
            },
          ],
        };
        onFileSelect(documentResult);
      }
    } catch (error) {
      console.error("Camera error:", error);
      Alert.alert(I18n.t("common.error"), I18n.t("vetRecords.form.photoError"));
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === undefined || bytes === null || isNaN(bytes) || bytes <= 0) {
      return `0 ${I18n.t("vetRecords.fileSizes.bytes")}`;
    }
    const k = 1024;
    const sizes = [
      I18n.t("vetRecords.fileSizes.bytes"),
      I18n.t("vetRecords.fileSizes.kb"),
      I18n.t("vetRecords.fileSizes.mb")
    ];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const validIndex = Math.min(Math.max(0, i), sizes.length - 1);
    return parseFloat((bytes / Math.pow(k, validIndex)).toFixed(2)) + " " + sizes[validIndex];
  };

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{I18n.t("vetRecords.form.documents")}</Text>
      <Text style={styles.sectionDescription}>
        {I18n.t("vetRecords.form.documentsDescription")}
      </Text>

      <View style={styles.uploadButtons}>
        <TouchableOpacity style={styles.uploadButton} onPress={handleTakePhoto}>
          <Ionicons name="camera" size={24} color={colors.primary} />
          <Text style={styles.uploadButtonText}>{I18n.t("vetRecords.form.takePhoto")}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.uploadButton}
          onPress={handlePickDocument}
        >
          <Ionicons name="document" size={24} color={colors.primary} />
          <Text style={styles.uploadButtonText}>{I18n.t("vetRecords.form.chooseFile")}</Text>
        </TouchableOpacity>
      </View>

      {/* Selected File */}
      {selectedFile && !selectedFile.canceled && selectedFile.assets[0] && (
        <View style={styles.filesList}>
          <View style={styles.fileItem}>
            <View style={styles.fileInfo}>
              <Ionicons
                name={
                  selectedFile.assets[0].mimeType?.startsWith("image/")
                    ? "image"
                    : "document"
                }
                size={20}
                color={colors.secondary}
              />
              <View style={styles.fileDetails}>
                <Text style={styles.fileName}>
                  {selectedFile.assets[0].name}
                </Text>
                {selectedFile.assets[0]?.size &&
                  selectedFile.assets[0].size > 0 && (
                    <Text style={styles.fileSize}>
                      {formatFileSize(selectedFile.assets[0].size)}
                    </Text>
                  )}
              </View>
            </View>
            <TouchableOpacity onPress={onFileRemove} style={styles.removeButton}>
              <Ionicons
                name="close-circle"
                size={20}
                color={colors.statusOverdue}
              />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  section: {
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  sectionTitle: {
    ...typography.styles.body,
    fontFamily: typography.body.semiBold,
    color: colors.text,
    marginBottom: 12,
  },
  sectionDescription: {
    ...typography.styles.bodySmall,
    color: colors.secondary,
    marginBottom: 16,
  },
  uploadButtons: {
    flexDirection: "row",
    gap: 12,
  },
  uploadButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    gap: 8,
  },
  uploadButtonText: {
    ...typography.styles.label,
    color: colors.text,
  },
  filesList: {
    marginTop: 16,
    gap: 8,
  },
  fileItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fileInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    ...typography.styles.label,
    color: colors.text,
  },
  fileSize: {
    ...typography.styles.caption,
    color: colors.secondary,
    marginTop: 2,
  },
  removeButton: {
    padding: 4,
  },
});