import { DocumentViewer } from "@/src/components/DocumentViewer";
import { PawLoadingIndicator } from "@/src/components/PawLoadingIndicator";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n, { languageChangeEmitter } from "@/src/i18n/i18n";
import { dataService } from "@/src/services/dataService";
import { Pet, VetRecord } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ViewRecordScreenProps {
  navigation: any;
  route: any;
}

export function ViewRecordScreen({ navigation, route }: ViewRecordScreenProps) {
  const { colors } = useSafeTheme();
  const { recordId, petId } = route.params;
  const [record, setRecord] = useState<VetRecord | null>(null);
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [showFullImage, setShowFullImage] = useState(false);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [, forceUpdate] = useState({});

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    safeArea: {
      flex: 1,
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
    content: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 32,
    },
    petInfo: {
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
    petName: {
      ...typography.styles.h3,
      color: colors.text,
    },
    recordCard: {
      margin: 24,
      backgroundColor: colors.background,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    recordHeader: {
      flexDirection: "row",
      alignItems: "center",
      padding: 20,
    },
    recordIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.buttonSecondary,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 16,
    },
    recordInfo: {
      flex: 1,
    },
    recordTitle: {
      ...typography.styles.h3,
      color: colors.text,
      marginBottom: 4,
    },
    recordCategory: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      marginBottom: 4,
    },
    recordDate: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    descriptionSection: {
      padding: 20,
      paddingTop: 0,
    },
    sectionTitle: {
      ...typography.styles.body,
      fontFamily: typography.body.semiBold,
      color: colors.text,
      marginBottom: 12,
    },
    recordDescription: {
      ...typography.styles.body,
      color: colors.text,
    },
    fileSection: {
      paddingHorizontal: 24,
    },
    fileCard: {
      backgroundColor: colors.background,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    fileHeader: {
      flexDirection: "row",
      alignItems: "center",
      padding: 16,
    },
    fileIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.buttonSecondary,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    fileInfo: {
      flex: 1,
    },
    fileName: {
      ...typography.styles.body,
      fontFamily: typography.body.semiBold,
      color: colors.text,
      marginBottom: 4,
    },
    fileDetails: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    imagePreviewContainer: {
      alignItems: "center",
      padding: 16,
      paddingTop: 0,
    },
    imagePreview: {
      width: Dimensions.get("window").width - 80,
      height: 200,
      borderRadius: 8,
    },
    imageOverlay: {
      position: "absolute",
      bottom: 8,
      right: 8,
      backgroundColor: "rgba(0, 0, 0, 0.7)",
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 4,
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    expandText: {
      ...typography.styles.caption,
      fontFamily: typography.body.semiBold,
      color: "white",
    },
    pdfPreviewContainer: {
      alignItems: "center",
      padding: 16,
      paddingTop: 0,
    },
    pdfPreviewPlaceholder: {
      width: "100%",
      height: 120,
      borderRadius: 8,
      backgroundColor: colors.backgroundSecondary,
      borderWidth: 2,
      borderColor: colors.border,
      borderStyle: "dashed",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    pdfPreviewText: {
      ...typography.styles.body,
      fontFamily: typography.body.semiBold,
      color: colors.text,
    },
    pdfPreviewSubtext: {
      ...typography.styles.caption,
      color: colors.secondary,
      textAlign: "center",
    },
    filePreviewContainer: {
      alignItems: "center",
      padding: 16,
      paddingTop: 0,
    },
    filePreviewPlaceholder: {
      width: "100%",
      height: 100,
      borderRadius: 8,
      backgroundColor: colors.backgroundSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
    },
    filePreviewText: {
      ...typography.styles.bodySmall,
      fontFamily: typography.body.semiBold,
      color: colors.text,
    },
    filePreviewSubtext: {
      ...typography.styles.caption,
      color: colors.secondary,
      textAlign: "center",
    },
    fullImageModal: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.9)",
      justifyContent: "center",
      alignItems: "center",
    },
    closeButton: {
      position: "absolute",
      top: 60,
      right: 20,
      zIndex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      borderRadius: 20,
      padding: 10,
    },
    fullImage: {
      width: Dimensions.get("window").width,
      height: Dimensions.get("window").height,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: 20,
    },
    loadingText: {
      ...typography.styles.body,
      color: colors.secondary,
      textAlign: "center",
    },
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [fetchedRecord, fetchedPet] = await Promise.all([
          dataService.getVetRecord(recordId),
          dataService.getPet(petId),
        ]);

        if (fetchedRecord && fetchedPet) {
          setRecord(fetchedRecord);
          setPet(fetchedPet);
        } else {
          navigation.goBack();
        }
      } catch (error) {
        console.error("Error loading record data:", error);
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [recordId, petId, navigation]);

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  const getCategoryIcon = (category: string): string => {
    const categoryMap: Record<string, string> = {
      vaccination: "shield-checkmark",
      medical_history: "medical-outline",
      lab_results: "analytics",
      insurance: "shield-outline",
      prescription: "medical",
      other: "document-text",
    };
    return categoryMap[category] || "document-text";
  };

  const getCategoryLabel = (category: string): string => {
    const categoryMap: Record<string, string> = {
      vaccination: I18n.t("vetRecords.categories.vaccination"),
      medical_history: I18n.t("vetRecords.categories.medicalHistory"),
      lab_results: I18n.t("vetRecords.categories.labResults"),
      insurance: I18n.t("vetRecords.categories.insurance"),
      prescription: I18n.t("vetRecords.categories.prescription"),
      other: I18n.t("vetRecords.categories.general"),
    };
    return categoryMap[category] || category;
  };

  const getCategoryColor = (category: string): string => {
    const categoryColorMap: Record<string, string> = {
      vaccination: colors.reminderVaccination, // Blue
      prescription: colors.reminderMedication, // Green
      medical_history: colors.reminderVet, // Red
      lab_results: colors.reminderVet, // Red
      insurance: colors.reminderOther, // Gray
      other: colors.reminderOther, // Gray
    };
    return categoryColorMap[category] || colors.reminderOther;
  };

  const getFileIcon = (fileType?: string): string => {
    if (!fileType) return "document-text";
    if (fileType.startsWith("image/")) return "image";
    if (fileType === "application/pdf") return "document-text";
    if (fileType.includes("word") || fileType.includes("msword"))
      return "document-text";
    if (fileType.includes("excel") || fileType.includes("sheet")) return "grid";
    if (fileType.includes("powerpoint") || fileType.includes("presentation"))
      return "easel";
    if (fileType.includes("text/plain")) return "document-text";
    if (fileType.includes("text/csv")) return "list";
    if (fileType.includes("zip") || fileType.includes("archive"))
      return "archive";
    return "document";
  };

  const getFileTypeLabel = (fileType?: string): string => {
    if (!fileType) return "";
    if (fileType.startsWith("image/")) return "Image";
    if (fileType === "application/pdf") return "PDF";
    if (fileType.includes("word") || fileType.includes("msword")) return "Word";
    if (fileType.includes("excel") || fileType.includes("sheet"))
      return "Excel";
    if (fileType.includes("powerpoint") || fileType.includes("presentation"))
      return "PowerPoint";
    if (fileType.includes("text/plain")) return "Text";
    if (fileType.includes("text/csv")) return "CSV";
    if (fileType.includes("zip") || fileType.includes("archive"))
      return "Archive";
    return "Document";
  };

  const formatFileSize = (bytes?: number): string => {
    if (bytes === undefined || bytes === null || isNaN(bytes) || bytes <= 0) {
      return "";
    }
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const validIndex = Math.min(Math.max(0, i), sizes.length - 1);
    return (
      parseFloat((bytes / Math.pow(k, validIndex)).toFixed(2)) +
      " " +
      sizes[validIndex]
    );
  };

  if (loading || !record || !pet) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={colors.primary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Record Details</Text>
            <View style={{ width: 24 }} />
          </View>
          <View style={styles.loadingContainer}>
            <PawLoadingIndicator size="large" />
            <Text style={styles.loadingText}>Loading record...</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Record Details</Text>
          {record.filePath ? (
            <TouchableOpacity onPress={() => setShowDocumentViewer(true)}>
              <Ionicons name="eye" size={24} color={colors.primary} />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 24 }} />
          )}
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Pet Info */}
          <View style={styles.petInfo}>
            <Text style={styles.petName}>{pet.name}</Text>
          </View>

          {/* Record Details */}
          <View style={styles.recordCard}>
            <View style={styles.recordHeader}>
              <View style={styles.recordIconContainer}>
                <Ionicons
                  name={getCategoryIcon(record.category) as any}
                  size={24}
                  color={getCategoryColor(record.category)}
                />
              </View>
              <View style={styles.recordInfo}>
                <Text style={styles.recordTitle}>{record.title}</Text>
                <Text style={styles.recordCategory}>
                  {getCategoryLabel(record.category)}
                </Text>
                <Text style={styles.recordDate}>
                  {record.recordDate.toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </Text>
              </View>
            </View>

            {record.description && (
              <View style={styles.descriptionSection}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.recordDescription}>
                  {record.description}
                </Text>
              </View>
            )}
          </View>

          {/* File Attachment */}
          {record.filePath && (
            <View style={styles.fileSection}>
              <Text style={styles.sectionTitle}>Attached File</Text>
              <View style={styles.fileCard}>
                <View style={styles.fileHeader}>
                  <View style={styles.fileIconContainer}>
                    <Ionicons
                      name={getFileIcon(record.fileType) as any}
                      size={24}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.fileInfo}>
                    <Text style={styles.fileName}>{record.originalName}</Text>
                    <Text style={styles.fileDetails}>
                      {getFileTypeLabel(record.fileType)}
                      {record.fileSize &&
                        ` • ${formatFileSize(record.fileSize)}`}
                    </Text>
                  </View>
                </View>

                {/* Image Preview */}
                {record.fileType?.startsWith("image/") && !imageError && (
                  <TouchableOpacity
                    style={styles.imagePreviewContainer}
                    onPress={() => setShowFullImage(true)}
                    activeOpacity={0.8}
                  >
                    <Image
                      source={{ uri: record.filePath }}
                      style={styles.imagePreview}
                      resizeMode="contain"
                      onError={() => setImageError(true)}
                    />
                    <View style={styles.imageOverlay}>
                      <Ionicons name="expand" size={24} color="white" />
                      <Text style={styles.expandText}>Tap to expand</Text>
                    </View>
                  </TouchableOpacity>
                )}

                {/* PDF Preview Placeholder */}
                {record.fileType === "application/pdf" && (
                  <TouchableOpacity
                    style={styles.pdfPreviewContainer}
                    onPress={() => setShowDocumentViewer(true)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.pdfPreviewPlaceholder}>
                      <Ionicons
                        name="document-text"
                        size={48}
                        color={colors.secondary}
                      />
                      <Text style={styles.pdfPreviewText}>PDF Document</Text>
                      <Text style={styles.pdfPreviewSubtext}>
                        Tap to view or share
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}

                {/* Other File Types Preview */}
                {record.fileType &&
                  !record.fileType.startsWith("image/") &&
                  record.fileType !== "application/pdf" && (
                    <TouchableOpacity
                      style={styles.filePreviewContainer}
                      onPress={() => setShowDocumentViewer(true)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.filePreviewPlaceholder}>
                        <Ionicons
                          name={getFileIcon(record.fileType) as any}
                          size={48}
                          color={colors.secondary}
                        />
                        <Text style={styles.filePreviewText}>
                          {getFileTypeLabel(record.fileType)} File
                        </Text>
                        <Text style={styles.filePreviewSubtext}>
                          Tap to view or share
                        </Text>
                      </View>
                    </TouchableOpacity>
                  )}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Full Screen Image Modal */}
        <Modal
          visible={showFullImage}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowFullImage(false)}
        >
          <View style={styles.fullImageModal}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowFullImage(false)}
            >
              <Ionicons name="close" size={30} color="white" />
            </TouchableOpacity>
            <Image
              source={{ uri: record.filePath }}
              style={styles.fullImage}
              resizeMode="contain"
            />
          </View>
        </Modal>

        {/* Document Viewer */}
        <DocumentViewer
          document={record}
          visible={showDocumentViewer}
          onClose={() => setShowDocumentViewer(false)}
        />
      </SafeAreaView>
    </View>
  );
}
