import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Modal, StyleSheet, Text, View } from "react-native";
import { typography } from "../constants/typography";
import { useSafeTheme } from "../contexts/SafeThemeContext";
import I18n from "../i18n/i18n";
import { Button } from "./Button";

interface SharedAccessWelcomeModalProps {
  visible: boolean;
  ownerName: string | null;
  onClose: () => void;
}

export function SharedAccessWelcomeModal({
  visible,
  ownerName,
  onClose,
}: SharedAccessWelcomeModalProps) {
  const { colors, isDark } = useSafeTheme();
  const styles = createStyles(colors, isDark);

  const message = ownerName
    ? I18n.t("subscription.welcome.messageWithName", { name: ownerName })
    : I18n.t("subscription.welcome.messageNoName");

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.iconContainer}>
            <Ionicons name="paw" size={48} color={colors.accent} />
          </View>

          <Text style={styles.title}>
            {I18n.t("subscription.welcome.title")}
          </Text>

          <Text style={styles.message}>{message}</Text>

          <Text style={styles.subtitle}>
            {I18n.t("subscription.welcome.subtitle")}
          </Text>

          <Button
            title={I18n.t("subscription.welcome.getStarted")}
            onPress={onClose}
            style={styles.closeButton}
          />
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: any, isDark: boolean) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 24,
    },
    modalContainer: {
      backgroundColor: isDark ? "#000000" : "#FFFFFF",
      borderRadius: 16,
      padding: 32,
      width: "100%",
      maxWidth: 400,
      alignItems: "center",
    },
    iconContainer: {
      marginBottom: 24,
    },
    title: {
      ...typography.styles.h3,
      color: colors.text,
      textAlign: "center",
      marginBottom: 16,
    },
    message: {
      ...typography.styles.body,
      color: colors.text,
      textAlign: "center",
      marginBottom: 16,
      lineHeight: 24,
    },
    subtitle: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      textAlign: "center",
      marginBottom: 32,
      lineHeight: 20,
    },
    closeButton: {
      width: "100%",
    },
  });
