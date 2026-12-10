import { Button } from "@/src/components/Button";
import { Input } from "@/src/components/Input";
import {
  CategorySelector,
  FileUploadSection,
  PetInfoHeader,
} from "@/src/components/vet-record";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n, { languageChangeEmitter } from "@/src/i18n/i18n";
import { dataService } from "@/src/services/dataService";
import { userLimitsService } from "@/src/services/userLimitsService";
import { useUserStore } from "@/src/store/useUserStore";
import { Pet, VetRecord } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface CreateVetRecordScreenProps {
  navigation: any;
  route: any;
}

export function CreateVetRecordScreen({
  navigation,
  route,
}: CreateVetRecordScreenProps) {
  const { colors } = useSafeTheme();
  const pet: Pet = route.params?.pet;
  const user = useUserStore((state) => state.user);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<VetRecord["category"]>("other");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] =
    useState<DocumentPicker.DocumentPickerResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert(I18n.t("common.error"), I18n.t("vetRecords.form.enterTitle"));
      return;
    }

    if (!selectedFile || selectedFile.canceled || !selectedFile.assets[0]) {
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("vetRecords.form.attachDocument")
      );
      return;
    }

    if (!user?.id) {
      Alert.alert(I18n.t("common.error"), "User not authenticated");
      return;
    }

    const limitCheck = await userLimitsService.checkVetRecordLimit(
      user.id,
      pet.id
    );
    if (!limitCheck.allowed) {
      Alert.alert(
        I18n.t("limits.limitReachedTitle"),
        `${limitCheck.message}\n\n${I18n.t("limits.storageOptimization")}`
      );
      return;
    }

    setLoading(true);

    try {
      const recordId =
        Date.now().toString() + Math.random().toString(36).substr(2, 9);

      const recordData: Omit<VetRecord, "createdAt" | "updatedAt"> = {
        id: recordId,
        petId: pet.id,
        category: category as any,
        title: title.trim(),
        description: description.trim() || undefined,
        recordDate: new Date(),
      };

      if (selectedFile && !selectedFile.canceled && selectedFile.assets[0]) {
        const asset = selectedFile.assets[0];
        try {
          const fileInfo = await FileSystem.getInfoAsync(asset.uri);
          if (!fileInfo.exists) {
            throw new Error(
              "Selected file no longer exists. Please try selecting the file again."
            );
          }
        } catch (fileCheckError: any) {
          console.error("File validation failed:", fileCheckError);
          throw new Error(
            `File validation failed: ${
              fileCheckError.message || "Could not access file"
            }`
          );
        }

        const timestamp = Date.now();
        const lastDotIndex = asset.name.lastIndexOf(".");
        const extension =
          lastDotIndex !== -1 ? asset.name.substring(lastDotIndex) : ".jpg";
        const filename = `record_${recordId}_${timestamp}${extension}`;

        let uploadResult;
        try {
          uploadResult = await dataService.uploadFile(
            "vet_records",
            filename,
            asset.uri
          );
        } catch (uploadError: any) {
          console.error("File upload failed:", uploadError);
          throw new Error(
            `Failed to upload file: ${uploadError.message || "Unknown error"}`
          );
        }

        recordData.fileName = filename;
        recordData.originalName = asset.name;
        recordData.fileType = asset.mimeType || "application/octet-stream";
        recordData.fileSize = asset.size || 0;
        recordData.filePath = uploadResult.url;

        if (asset.mimeType?.startsWith("image/")) {
        }
      }
      await dataService.createVetRecord(recordData);

      Alert.alert(I18n.t("common.success"), I18n.t("vetRecords.form.success"), [
        {
          text: I18n.t("common.ok"),
          onPress: () => {
            navigation.goBack();
          },
        },
      ]);
    } catch (error: any) {
      console.error("Failed to create record:", error);
      console.error("Error details:", {
        message: error?.message,
        code: error?.code,
        stack: error?.stack,
      });

      const errorMessage =
        error?.message || I18n.t("vetRecords.form.createError");
      Alert.alert(I18n.t("common.error"), errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: {
      ...typography.styles.h4,
      color: colors.text,
    },
    keyboardView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 100,
    },
    content: {
      flex: 1,
    },
    section: {
      paddingHorizontal: 24,
      paddingVertical: 8,
    },
    footer: {
      paddingHorizontal: 24,
      paddingVertical: 16,
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
  });

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {I18n.t("vetRecords.form.newVetRecord")}
          </Text>
          <View style={{ width: 24 }} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              {/* Pet Info */}
              <PetInfoHeader pet={pet} />

              {/* Category Selection */}
              <CategorySelector
                selectedCategory={category}
                onCategorySelect={setCategory}
              />

              {/* Title Input */}
              <View style={styles.section}>
                <Input
                  label={I18n.t("vetRecords.form.title")}
                  placeholder={I18n.t("vetRecords.form.titlePlaceholder")}
                  value={title}
                  onChangeText={setTitle}
                />
              </View>

              {/* Description Input */}
              <View style={styles.section}>
                <Input
                  label={I18n.t("vetRecords.form.description")}
                  placeholder={I18n.t("vetRecords.form.descriptionPlaceholder")}
                  value={description}
                  onChangeText={setDescription}
                  numberOfLines={3}
                />
              </View>

              {/* Document Upload */}
              <FileUploadSection
                selectedFile={selectedFile}
                onFileSelect={setSelectedFile}
                onFileRemove={() => setSelectedFile(null)}
              />
            </View>
          </ScrollView>

          {/* Create Button */}
          <View style={styles.footer}>
            <Button
              title={I18n.t("vetRecords.form.createRecord")}
              onPress={handleCreate}
              loading={loading}
              disabled={
                !title.trim() ||
                !selectedFile ||
                selectedFile.canceled ||
                !selectedFile.assets[0]
              }
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
