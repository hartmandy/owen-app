import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/src/components/Button";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import I18n from "@/src/i18n/i18n";

interface DeleteAccountModalProps {
  visible: boolean;
  onClose: () => void;
  onDelete: () => Promise<void>;
  loading?: boolean;
}

export function DeleteAccountModal({
  visible,
  onClose,
  onDelete,
  loading = false,
}: DeleteAccountModalProps) {
  const { colors, isDark } = useSafeTheme();

  const styles = StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    modalContent: {
      backgroundColor: isDark ? colors.backgroundSecondary : colors.background,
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
    closeButton: {
      padding: 4,
    },
    modalBody: {
      marginBottom: 24,
    },
    warningContainer: {
      backgroundColor: isDark ? "rgba(239, 68, 68, 0.1)" : "rgba(239, 68, 68, 0.05)",
      borderRadius: 8,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: isDark ? "rgba(239, 68, 68, 0.3)" : "rgba(239, 68, 68, 0.2)",
    },
    warningText: {
      ...typography.styles.body,
      color: colors.error,
      textAlign: "center",
    },
    descriptionText: {
      ...typography.styles.body,
      color: colors.textSecondary,
      textAlign: "center",
      marginBottom: 8,
    },
    permanentText: {
      ...typography.styles.bodySmall,
      color: colors.error,
      textAlign: "center",
      fontFamily: typography.body.semiBold,
    },
    modalActions: {
      flexDirection: "row",
      gap: 12,
    },
    cancelButton: {
      flex: 1,
    },
    deleteButton: {
      flex: 1,
      backgroundColor: colors.error,
    },
    loadingContainer: {
      alignItems: "center",
      paddingVertical: 40,
    },
    loadingText: {
      ...typography.styles.body,
      color: colors.textSecondary,
      marginTop: 16,
    },
  });

  const handleDelete = async () => {
    await onDelete();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>
                {I18n.t("profile.deletingAccount")}
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {I18n.t("profile.deleteAccount")}
                </Text>
                <TouchableOpacity
                  onPress={onClose}
                  style={styles.closeButton}
                  disabled={loading}
                >
                  <Ionicons name="close" size={24} color={colors.secondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.modalBody}>
                <View style={styles.warningContainer}>
                  <Text style={styles.warningText}>
                    {I18n.t("profile.deleteAccountWarning")}
                  </Text>
                </View>

                <Text style={styles.descriptionText}>
                  {I18n.t("profile.deleteAccountDescription")}
                </Text>

                <Text style={styles.permanentText}>
                  {I18n.t("profile.deleteAccountPermanent")}
                </Text>
              </View>

              <View style={styles.modalActions}>
                <Button
                  title={I18n.t("common.cancel")}
                  onPress={onClose}
                  variant="secondary"
                  style={styles.cancelButton}
                  disabled={loading}
                />
                <Button
                  title={I18n.t("profile.deleteAccount")}
                  onPress={handleDelete}
                  style={styles.deleteButton}
                  disabled={loading}
                />
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}