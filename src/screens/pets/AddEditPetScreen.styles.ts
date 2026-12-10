import { typography } from "@/src/constants/typography";
import { ThemeColors } from "@/src/types/theme";
import { StyleSheet } from "react-native";

export const createAddEditPetScreenStyles = (colors: ThemeColors) =>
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
      borderBottomColor: colors.borderLight,
    },
    headerTitle: {
      ...typography.styles.h4,
      color: colors.text,
    },
    progressContainer: {
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
    progressBar: {
      height: 4,
      backgroundColor: colors.borderLight,
      borderRadius: 2,
      marginBottom: 8,
    },
    progressFill: {
      height: "100%",
      backgroundColor: colors.accent,
      borderRadius: 2,
    },
    progressText: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    keyboardView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: 16,
    },
    buttonContainer: {
      flexDirection: "row",
      paddingHorizontal: 24,
      paddingVertical: 16,
      gap: 12,
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
    },
    backButton: {
      flex: 1,
    },
    nextButton: {
      flex: 2,
    },
    nextButtonAdjusted: {
      flex: 1,
    },
    saveButton: {
      flex: 1,
    },
    deleteButton: {
      padding: 4,
    },
  });

export type AddEditPetScreenStyles = ReturnType<
  typeof createAddEditPetScreenStyles
>;
