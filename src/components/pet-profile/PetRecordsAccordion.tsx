import { Accordion } from "@/src/components/Accordion";
import {
  getCategoryColor,
  getCategoryIcon,
  getCategoryLabel,
} from "@/src/constants/vetRecords";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n, { languageChangeEmitter } from "@/src/i18n/i18n";
import { Pet, VetRecord } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface PetRecordsAccordionProps {
  pet: Pet;
  records: VetRecord[];
  navigation: any;
}

export function PetRecordsAccordion({
  pet,
  records,
  navigation,
}: PetRecordsAccordionProps) {
  const { colors } = useSafeTheme();
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  const formatDate = (date?: Date): string => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const styles = createStyles(colors);

  return (
    <Accordion
      title={I18n.t("pets.records.title")}
      icon="document-text-outline"
      defaultOpen={false}
    >
      {records.length === 0 ? (
        <View style={styles.emptyRecords}>
          <Image
            source={require("@/assets/images/record.png")}
            style={styles.emptyRecordIcon}
            resizeMode="contain"
          />
          <Text style={styles.emptyText}>
            {I18n.t("pets.records.noRecords")}
          </Text>
          <TouchableOpacity
            style={styles.addRecordButton}
            onPress={() => navigation?.navigate("VeterinaryRecords", { pet })}
          >
            <Ionicons
              name="add-circle-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.addRecordText}>
              {I18n.t("pets.records.addFirstRecord")}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View>
          {records.slice(0, 2).map((record) => (
            <TouchableOpacity
              key={record.id}
              style={styles.vetRecordCard}
              onPress={() =>
                navigation?.navigate("ViewRecord", {
                  recordId: record.id,
                  petId: pet.id,
                })
              }
            >
              <View style={styles.vetRecordHeader}>
                <View style={styles.vetRecordIconContainer}>
                  <Ionicons
                    name={getCategoryIcon(record.category) as any}
                    size={20}
                    color={getCategoryColor(record.category)}
                  />
                </View>
                <View style={styles.vetRecordInfo}>
                  <Text style={styles.vetRecordTitle}>{record.title}</Text>
                  <Text style={styles.vetRecordCategory}>
                    {getCategoryLabel(record.category)}
                  </Text>
                  <Text style={styles.vetRecordDate}>
                    {formatDate(record.recordDate)}
                  </Text>
                </View>
                <View style={styles.vetRecordActions}>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={colors.secondary}
                  />
                </View>
              </View>
            </TouchableOpacity>
          ))}

          {records.length > 0 && (
            <TouchableOpacity
              style={styles.viewAllRecords}
              onPress={() => navigation?.navigate("VeterinaryRecords", { pet })}
            >
              <Text style={styles.viewAllText}>
                {I18n.t("pets.records.viewAllRecords")}
              </Text>
              <Ionicons name="arrow-forward" size={20} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>
      )}
    </Accordion>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    emptyRecords: {
      alignItems: "center",
      paddingVertical: 32,
    },
    emptyRecordIcon: {
      width: 48,
      height: 48,
      opacity: 0.3,
    },
    emptyText: {
      fontSize: 16,
      color: colors.secondary,
      marginTop: 12,
      marginBottom: 20,
    },
    addRecordButton: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 8,
      backgroundColor: colors.buttonSecondary,
      borderRadius: 20,
    },
    addRecordText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
      marginLeft: 6,
    },
    vetRecordCard: {
      backgroundColor: colors.background,
      borderRadius: 12,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.borderLight,
      overflow: "hidden",
    },
    vetRecordHeader: {
      flexDirection: "row",
      alignItems: "center",
      padding: 16,
    },
    vetRecordIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.buttonSecondary,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    vetRecordInfo: {
      flex: 1,
    },
    vetRecordTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 4,
    },
    vetRecordCategory: {
      fontSize: 12,
      color: colors.secondary,
      marginBottom: 2,
    },
    vetRecordDate: {
      fontSize: 12,
      color: colors.secondary,
    },
    vetRecordActions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    viewAllRecords: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 12,
      marginTop: 8,
    },
    viewAllText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
      marginRight: 6,
    },
  });
