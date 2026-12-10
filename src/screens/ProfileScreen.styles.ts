import { typography } from "@/src/constants/typography";
import { ThemeColors } from "@/src/types/theme";
import { StyleSheet } from "react-native";

export const createProfileScreenStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    safeArea: {
      flex: 1,
    },
    header: {
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
    },
    headerTitle: {
      ...typography.styles.h2,
    },
    content: {
      flex: 1,
      paddingHorizontal: 24,
      paddingTop: 24,
    },
    profileCard: {
      borderRadius: 12,
      padding: 24,
      marginBottom: 24,
      borderWidth: 1,
    },
    userInfo: {
      gap: 16,
    },
    nameLabel: {
      ...typography.styles.label,
      color: colors.secondary,
      marginBottom: 4,
    },
    nameValue: {
      ...typography.styles.bodyLarge,
      fontFamily: typography.body.semiBold,
      color: colors.text,
    },
    emailLabel: {
      ...typography.styles.label,
      color: colors.secondary,
      marginBottom: 4,
    },
    emailValue: {
      ...typography.styles.body,
      fontFamily: typography.body.semiBold,
      color: colors.text,
    },
    section: {
      borderRadius: 12,
      padding: 24,
      marginBottom: 24,
      borderWidth: 1,
    },
    sectionTitle: {
      ...typography.styles.h4,
      color: colors.text,
      marginBottom: 20,
    },
    settingRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    lastSettingRow: {
      borderBottomWidth: 0,
    },
    settingInfo: {
      flex: 1,
      marginRight: 16,
    },
    settingLabel: {
      ...typography.styles.button,
      color: colors.text,
      marginBottom: 2,
    },
    settingDescription: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    supportButton: {
      backgroundColor: colors.backgroundSecondary,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.borderLight,
      marginBottom: 12,
    },
    supportButtonContent: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 16,
      paddingHorizontal: 16,
    },
    supportButtonText: {
      ...typography.styles.button,
      flex: 1,
      color: colors.text,
      marginLeft: 12,
    },
    actions: {
      paddingBottom: 32,
      marginTop: 8,
    },
    subscriptionButton: {
      width: "100%",
      marginBottom: 12,
    },
    signOutButton: {
      width: "100%",
    },
    deleteAccountButton: {
      width: "100%",
      marginTop: 12,
    },
    languageSwitcherRow: {
      paddingVertical: 8,
    },
    nameRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
    },
    nameContainer: {
      flex: 1,
    },
    editButton: {
      padding: 8,
      marginTop: -8,
      marginRight: -8,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "flex-start",
      paddingHorizontal: 24,
      paddingTop: 100,
    },
    modalContent: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 24,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    },
    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 24,
    },
    modalTitle: {
      ...typography.styles.h3,
      color: colors.text,
    },
    modalBody: {
      marginBottom: 24,
    },
    modalActions: {
      flexDirection: "row",
      gap: 12,
    },
    cancelButton: {
      flex: 1,
    },
    saveButton: {
      flex: 2,
    },
    sharingSection: {
      borderRadius: 12,
      padding: 24,
      marginBottom: 24,
      borderWidth: 1,
    },
    sharingTitle: {
      ...typography.styles.h4,
      color: colors.text,
      marginBottom: 16,
    },
    sharingDescription: {
      ...typography.styles.body,
      color: colors.secondary,
      marginBottom: 20,
    },
    codeContainer: {
      backgroundColor: colors.cardBackground,
      borderRadius: 8,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    codeLabel: {
      ...typography.styles.label,
      color: colors.secondary,
      marginBottom: 8,
    },
    codeValue: {
      ...typography.styles.h3,
      fontFamily: typography.body.semiBold,
      color: colors.primary,
      letterSpacing: 2,
    },
    codeActions: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 16,
    },
    codeButton: {
      flex: 1,
    },
    linkedUserContainer: {
      backgroundColor: colors.cardBackground,
      borderRadius: 8,
      padding: 16,
      marginTop: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    linkedUserTitle: {
      ...typography.styles.label,
      color: colors.secondary,
      marginBottom: 8,
    },
    linkedUserInfo: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    linkedUserDetails: {
      flex: 1,
    },
    linkedUserName: {
      ...typography.styles.bodyLarge,
      fontFamily: typography.body.semiBold,
      color: colors.text,
      marginBottom: 4,
    },
    linkedUserEmail: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    removeButton: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 6,
      backgroundColor: colors.error + "10",
    },
    removeButtonText: {
      ...typography.styles.bodySmall,
      color: colors.error,
      fontFamily: typography.body.semiBold,
    },
  });

export type ProfileScreenStyles = ReturnType<typeof createProfileScreenStyles>;
