import { typography } from "@/src/constants/typography";
import { VET_RECORD_CATEGORIES } from "@/src/constants/vetRecords";
import { VetRecord } from "@/src/types";
import { getResponsiveButtonGrid } from "@/src/utils/responsive";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface CategorySelectorProps {
  selectedCategory: VetRecord["category"];
  onCategorySelect: (category: VetRecord["category"]) => void;
}

export function CategorySelector({
  selectedCategory,
  onCategorySelect,
}: CategorySelectorProps) {
  const { colors } = useSafeTheme();
  const styles = createStyles(colors);
  const [responsiveGrid, setResponsiveGrid] = useState(getResponsiveButtonGrid());
  const [, forceUpdate] = useState({});

  // Handle screen dimension changes for responsive layout
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', () => {
      setResponsiveGrid(getResponsiveButtonGrid());
    });

    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  const getCategoryLabel = (categoryId: string): string => {
    const categoryMap: Record<string, string> = {
      vaccination: I18n.t("vetRecords.categories.vaccination"),
      medical_history: I18n.t("vetRecords.categories.medicalHistory"),
      lab_results: I18n.t("vetRecords.categories.labResults"),
      insurance: I18n.t("vetRecords.categories.insurance"),
      prescription: I18n.t("vetRecords.categories.prescription"),
      other: I18n.t("vetRecords.categories.general"),
    };
    return categoryMap[categoryId] || categoryId;
  };
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{I18n.t("vetRecords.form.category")}</Text>
      <View style={styles.categoryGrid}>
        {VET_RECORD_CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.categoryOption,
              {
                width: responsiveGrid.width as any,
                aspectRatio: responsiveGrid.aspectRatio,
                padding: responsiveGrid.padding,
              },
              selectedCategory === cat.id && styles.categoryOptionSelected,
            ]}
            onPress={() => onCategorySelect(cat.id as VetRecord["category"])}
          >
            <View style={styles.categoryContent}>
              <Ionicons
                name={cat.icon as any}
                size={responsiveGrid.iconSize}
                color={
                  selectedCategory === cat.id ? colors.white : colors.secondary
                }
              />
              <Text
                style={[
                  styles.categoryText,
                  { marginTop: responsiveGrid.marginTop },
                  selectedCategory === cat.id && styles.categoryTextSelected,
                ]}
              >
                {getCategoryLabel(cat.id)}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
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
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  categoryOption: {
    // Dynamic properties (width, aspectRatio, padding) are applied inline
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryOptionSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  categoryContent: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  categoryText: {
    ...typography.styles.caption,
    color: colors.secondary,
    // marginTop is applied inline dynamically
    textAlign: "center",
  },
  categoryTextSelected: {
    color: colors.textOnAccent,
    fontFamily: typography.body.semiBold,
  },
});