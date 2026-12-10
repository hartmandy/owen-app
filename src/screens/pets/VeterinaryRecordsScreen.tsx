import { Button } from "@/src/components/Button";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n, { languageChangeEmitter } from "@/src/i18n/i18n";
import { dataService } from "@/src/services/dataService";
import { emailService } from "@/src/services/emailService";
import { Pet, VetRecord } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface VeterinaryRecordsScreenProps {
  navigation: any;
  route: any;
}

interface RecordCardProps {
  record: VetRecord;
  onView: () => void;
  onEmail: () => void;
  onDelete: () => void;
  colors: any;
  styles: any;
}

function RecordCard({
  record,
  onView,
  onEmail,
  onDelete,
  colors,
  styles,
}: RecordCardProps) {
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
    if (fileType.startsWith("image/"))
      return I18n.t("vetRecords.fileTypes.image");
    if (fileType === "application/pdf")
      return I18n.t("vetRecords.fileTypes.pdf");
    if (fileType.includes("word") || fileType.includes("msword"))
      return I18n.t("vetRecords.fileTypes.word");
    if (fileType.includes("excel") || fileType.includes("sheet"))
      return I18n.t("vetRecords.fileTypes.excel");
    if (fileType.includes("powerpoint") || fileType.includes("presentation"))
      return I18n.t("vetRecords.fileTypes.powerpoint");
    if (fileType.includes("text/plain"))
      return I18n.t("vetRecords.fileTypes.text");
    if (fileType.includes("text/csv"))
      return I18n.t("vetRecords.fileTypes.csv");
    if (fileType.includes("zip") || fileType.includes("archive"))
      return I18n.t("vetRecords.fileTypes.archive");
    return I18n.t("vetRecords.fileTypes.document");
  };

  const formatFileSize = (bytes?: number): string => {
    if (bytes === undefined || bytes === null || isNaN(bytes) || bytes <= 0) {
      return "";
    }
    const k = 1024;
    const sizes = [
      I18n.t("vetRecords.fileSizes.bytes"),
      I18n.t("vetRecords.fileSizes.kb"),
      I18n.t("vetRecords.fileSizes.mb"),
      I18n.t("vetRecords.fileSizes.gb"),
    ];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const validIndex = Math.min(Math.max(0, i), sizes.length - 1);
    return (
      parseFloat((bytes / Math.pow(k, validIndex)).toFixed(2)) +
      " " +
      sizes[validIndex]
    );
  };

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

  return (
    <View style={styles.recordCard}>
      <View style={styles.recordHeader}>
        <View style={styles.recordIconContainer}>
          <Ionicons
            name={getCategoryIcon(record.category) as any}
            size={20}
            color={getCategoryColor(record.category)}
          />
        </View>
        <View style={styles.recordInfo}>
          <Text style={styles.recordTitle}>{record.title}</Text>
          <Text style={styles.recordCategory}>
            {getCategoryLabel(record.category)}
          </Text>
          <Text style={styles.recordDate}>
            {record.recordDate.toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.recordActions}>
          {record.filePath && (
            <TouchableOpacity style={styles.emailButton} onPress={onEmail}>
              <Ionicons name="send" size={18} color={colors.primary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
            <Ionicons name="trash-outline" size={18} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>

      {record.description && (
        <Text style={styles.recordDescription}>{record.description}</Text>
      )}

      {/* File Preview */}
      {record.filePath && (
        <TouchableOpacity style={styles.filePreview} onPress={onView}>
          <View style={styles.fileHeader}>
            <View style={styles.fileIconContainer}>
              <Ionicons
                name={getFileIcon(record.fileType) as any}
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.fileInfo}>
              <Text style={styles.fileName}>{record.originalName}</Text>
              <Text style={styles.fileDetails}>
                {getFileTypeLabel(record.fileType)}
                {record.fileSize && ` • ${formatFileSize(record.fileSize)}`}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={colors.secondary}
            />
          </View>

          {/* Image Preview */}
          {record.fileType?.startsWith("image/") && (
            <View style={styles.imagePreviewContainer}>
              <Image
                source={{ uri: record.filePath }}
                style={styles.imagePreview}
                resizeMode="cover"
              />
            </View>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

export function VeterinaryRecordsScreen({
  navigation,
  route,
}: VeterinaryRecordsScreenProps) {
  const { colors } = useSafeTheme();
  const pet: Pet = route.params?.pet;
  const [refreshing, setRefreshing] = useState(false);
  const [records, setRecords] = useState<VetRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredRecords, setFilteredRecords] = useState<VetRecord[]>([]);
  const [, forceUpdate] = useState({});

  const loadRecords = useCallback(async () => {
    if (!pet?.id) return;

    try {
      const petRecords = await dataService.getVetRecordsByPetId(pet.id);
      setRecords(petRecords);
    } catch (err) {
      console.error("Failed to load vet records:", err);
    }
  }, [pet?.id]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  // Refresh records when screen comes into focus (e.g., after creating a new record)
  useFocusEffect(
    useCallback(() => {
      loadRecords();
    }, [loadRecords])
  );

  useEffect(() => {
    // Filter records based on search query
    if (searchQuery.trim() === "") {
      setFilteredRecords(records);
    } else {
      const filtered = records.filter(
        (record) =>
          record.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          record.description
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          record.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredRecords(filtered);
    }
  }, [records, searchQuery]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadRecords();
    setRefreshing(false);
  };

  const handleSendRecord = async (record: VetRecord) => {
    await emailService.sendSingleRecord(pet, record);
  };

  const handleSendAllRecords = async () => {
    await emailService.sendAllRecords(pet, records);
  };

  const handleShareAllRecords = async () => {
    await emailService.exportPetRecords(pet, records);
  };

  const handleDeleteRecord = (record: VetRecord) => {
    Alert.alert(
      I18n.t("vetRecords.deleteRecord"),
      I18n.t("vetRecords.deleteConfirmation"),
      [
        { text: I18n.t("common.cancel"), style: "cancel" },
        {
          text: I18n.t("common.delete"),
          style: "destructive",
          onPress: async () => {
            try {
              if (record.filePath) {
                try {
                  await dataService.deleteFile(record.filePath);
                } catch (fileErr: any) {
                  console.warn(
                    "Failed to delete file:",
                    fileErr?.message || fileErr
                  );
                }
              }
              await dataService.deleteVetRecord(record.id);
              await loadRecords();
              forceUpdate({});

              Alert.alert(
                I18n.t("common.success"),
                I18n.t("vetRecords.deleteSuccess")
              );
            } catch (err) {
              console.error("Failed to delete record:", err);
              Alert.alert(
                I18n.t("common.error"),
                I18n.t("vetRecords.deleteError")
              );
            }
          },
        },
      ]
    );
  };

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
    petInfo: {
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
    petName: {
      ...typography.styles.h3,
      color: colors.text,
      marginBottom: 4,
    },
    petDetails: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    sendAllContainer: {
      paddingHorizontal: 24,
      paddingVertical: 12,
      flexDirection: "row",
      gap: 12,
    },
    sendAllButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.buttonSecondary,
      paddingVertical: 14,
      paddingHorizontal: 24,
      borderRadius: 8,
      gap: 8,
    },
    emailButton: {
      backgroundColor: colors.buttonSecondary,
    },
    shareButton: {
      backgroundColor: colors.buttonSecondary,
    },
    sendAllButtonText: {
      ...typography.styles.button,
      color: colors.text,
      fontSize: 14,
    },
    searchContainer: {
      paddingHorizontal: 24,
      paddingVertical: 12,
    },
    searchInputContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.inputBackground,
      borderRadius: 8,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      height: 48,
    },
    searchInput: {
      flex: 1,
      marginLeft: 8,
      ...typography.styles.body,
      color: colors.text,
    },
    recordDescription: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      paddingHorizontal: 16,
      paddingBottom: 12,
    },
    filePreview: {
      backgroundColor: colors.backgroundSecondary,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      padding: 16,
    },
    fileHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },
    fileIconContainer: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    fileInfo: {
      flex: 1,
    },
    fileName: {
      ...typography.styles.label,
      color: colors.text,
      marginBottom: 2,
    },
    fileDetails: {
      ...typography.styles.caption,
      color: colors.secondary,
    },
    imagePreviewContainer: {
      alignItems: "center",
      marginBottom: 12,
    },
    imagePreview: {
      width: "100%",
      height: 120,
      borderRadius: 8,
    },
    content: {
      flex: 1,
    },
    emptyState: {
      alignItems: "center",
      paddingVertical: 60,
      paddingHorizontal: 32,
    },
    emptyStateIcon: {
      width: 64,
      height: 64,
      opacity: 0.3,
    },
    emptyStateTitle: {
      ...typography.styles.h4,
      color: colors.text,
      marginTop: 16,
      marginBottom: 8,
    },
    emptyStateDescription: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      textAlign: "center",
      marginBottom: 24,
    },
    emptyStateButton: {
      paddingHorizontal: 32,
    },
    emptySearchState: {
      paddingVertical: 40,
      alignItems: "center",
    },
    emptySearchText: {
      ...typography.styles.body,
      color: colors.secondary,
      textAlign: "center",
    },
    recordsContainer: {
      padding: 24,
    },
    sectionTitle: {
      ...typography.styles.h4,
      color: colors.text,
      marginBottom: 16,
    },
    recordCard: {
      backgroundColor: colors.background,
      borderRadius: 12,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    recordHeader: {
      flexDirection: "row",
      alignItems: "center",
      padding: 16,
    },
    recordIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.buttonSecondary,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    recordInfo: {
      flex: 1,
    },
    recordTitle: {
      ...typography.styles.button,
      color: colors.text,
      marginBottom: 4,
    },
    recordCategory: {
      ...typography.styles.caption,
      color: colors.secondary,
      marginBottom: 2,
    },
    recordDate: {
      ...typography.styles.caption,
      color: colors.secondary,
    },
    recordActions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    deleteButton: {
      padding: 8,
      borderRadius: 6,
    },
    tapToViewHint: {
      ...typography.styles.caption,
      fontSize: 11,
      color: colors.textTertiary,
      fontStyle: "italic",
      textAlign: "center",
    },
  });

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{I18n.t("vetRecords.title")}</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate("CreateVetRecord", { pet })}
          >
            <Ionicons name="add" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.petInfo}>
          <Text style={styles.petName}>{pet?.name}</Text>
        </View>

        {/* Send All & Share Buttons */}
        {records.length > 0 && (
          <View style={styles.sendAllContainer}>
            <TouchableOpacity
              style={[styles.sendAllButton, styles.emailButton]}
              onPress={handleSendAllRecords}
            >
              <Ionicons name="mail" size={18} color={colors.text} />
              <Text style={styles.sendAllButtonText}>
                Email All ({records.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sendAllButton, styles.shareButton]}
              onPress={handleShareAllRecords}
            >
              <Ionicons name="share" size={18} color={colors.text} />
              <Text style={styles.sendAllButtonText}>Share All</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Search Bar */}
        {records.length > 0 && (
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Ionicons name="search" size={20} color={colors.secondary} />
              <TextInput
                style={styles.searchInput}
                placeholder={I18n.t("vetRecords.searchPlaceholder")}
                placeholderTextColor={colors.textPlaceholder}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>
        )}

        <ScrollView
          style={styles.content}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {records.length === 0 ? (
            <View style={styles.emptyState}>
              <Image
                source={require("@/assets/images/record.png")}
                style={styles.emptyStateIcon}
                resizeMode="contain"
              />
              <Text style={styles.emptyStateTitle}>
                {I18n.t("vetRecords.noRecords")}
              </Text>
              <Text style={styles.emptyStateDescription}>
                {I18n.t("vetRecords.noRecordsDescription", {
                  petName: pet?.name,
                })}
              </Text>
              <Button
                title={I18n.t("vetRecords.createFirstRecord")}
                onPress={() => navigation.navigate("CreateVetRecord", { pet })}
                style={styles.emptyStateButton}
              />
            </View>
          ) : (
            <View style={styles.recordsContainer}>
              <Text style={styles.sectionTitle}>
                {searchQuery
                  ? filteredRecords.length === 0
                    ? I18n.t("vetRecords.noResultsFound")
                    : `Records (${filteredRecords.length} found)`
                  : I18n.t("vetRecords.records")}
              </Text>
              {filteredRecords.length === 0 && searchQuery ? (
                <View style={styles.emptySearchState}>
                  <Text style={styles.emptySearchText}>
                    {I18n.t("vetRecords.noResultsDescription")}
                  </Text>
                </View>
              ) : (
                filteredRecords.map((record) => (
                  <RecordCard
                    key={record.id}
                    record={record}
                    onView={() =>
                      navigation.navigate("ViewRecord", {
                        recordId: record.id,
                        petId: pet.id,
                      })
                    }
                    onEmail={() => handleSendRecord(record)}
                    onDelete={() => handleDeleteRecord(record)}
                    colors={colors}
                    styles={styles}
                  />
                ))
              )}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
