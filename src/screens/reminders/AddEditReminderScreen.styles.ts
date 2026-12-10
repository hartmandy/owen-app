import { typography } from "@/src/constants/typography";
import { ThemeColors } from "@/src/types/theme";
import { StyleSheet } from "react-native";

export const createAddEditReminderScreenStyles = (colors: ThemeColors) =>
  StyleSheet.create({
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
    keyboardView: {
      flex: 1,
    },
    scrollContent: {
      paddingVertical: 24,
    },
    section: {
      marginBottom: 24,
      paddingHorizontal: 24,
    },
    sectionTitle: {
      ...typography.styles.body,
      fontFamily: typography.body.semiBold,
      color: colors.text,
      marginBottom: 16,
    },
    sectionSubtitle: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      marginBottom: 16,
    },
    petSelector: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    petOption: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    petOptionSelected: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    petOptionText: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    petOptionTextSelected: {
      color: colors.textOnAccent,
      fontFamily: typography.body.semiBold,
    },
    typeGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
    },
    typeOption: {
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },
    typeOptionSelected: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    typeOptionContent: {
      alignItems: "center",
      justifyContent: "center",
      flex: 1,
    },
    typeOptionText: {
      ...typography.styles.caption,
      color: colors.secondary,
      textAlign: "center",
      lineHeight: 16,
    },
    typeOptionTextSelected: {
      color: colors.textOnAccent,
      fontFamily: typography.body.semiBold,
    },
    dateTimeRow: {
      flexDirection: "row",
      gap: 12,
    },
    dateTimeButton: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      backgroundColor: colors.background,
      minHeight: 48,
    },
    dateButton: {
      flex: 2,
    },
    timeButton: {
      flex: 1,
    },
    dateTimeButtonText: {
      ...typography.styles.bodySmall,
      marginLeft: 8,
      color: colors.text,
      flex: 1,
      flexWrap: "wrap",
    },
    recurringOption: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      marginBottom: 8,
      borderRadius: 8,
    },
    recurringOptionSelected: {
      backgroundColor: colors.backgroundSecondary,
    },
    radioButton: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: colors.border,
      marginRight: 12,
    },
    radioButtonSelected: {
      borderColor: colors.accent,
      backgroundColor: colors.accent,
    },
    recurringOptionText: {
      ...typography.styles.bodySmall,
      color: colors.text,
    },
    customIntervalInput: {
      marginTop: 12,
    },
    saveButton: {
      marginHorizontal: 24,
      marginTop: 16,
    },
    noPetsContainer: {
      alignItems: "center",
      paddingVertical: 32,
      paddingHorizontal: 24,
    },
    noPetsIcon: {
      marginBottom: 16,
    },
    noPetsText: {
      ...typography.styles.h4,
      color: colors.text,
      marginBottom: 8,
    },
    noPetsSubtext: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      textAlign: "center",
      marginBottom: 24,
    },
    addPetButton: {
      paddingHorizontal: 32,
    },
    reminderTimeOption: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      marginBottom: 8,
      borderRadius: 8,
    },
    reminderTimeOptionSelected: {
      backgroundColor: colors.backgroundSecondary,
    },
    reminderTimeOptionText: {
      ...typography.styles.bodySmall,
      color: colors.text,
    },
  });

export type AddEditReminderScreenStyles = ReturnType<
  typeof createAddEditReminderScreenStyles
>;
