import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import I18n from '@/src/i18n/i18n';

interface PetsHeaderProps {
  onAddPet: () => void;
}

export function PetsHeader({ onAddPet }: PetsHeaderProps) {
  const { colors } = useSafeTheme();
  const styles = createStyles(colors);
  
  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>{I18n.t("pets.title")}</Text>
      <TouchableOpacity onPress={onAddPet} style={styles.addButton}>
        <Ionicons name="add" size={24} color={colors.textOnAccent} />
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerTitle: {
    ...typography.styles.h2,
    color: colors.primary,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
});