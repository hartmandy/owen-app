import { Button } from "@/src/components/Button";
import { Input } from "@/src/components/Input";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n from "@/src/i18n/i18n";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface EmailModalProps {
  visible: boolean;
  onClose: () => void;
  onSend: (email: string) => void;
  title?: string;
  description?: string;
}

export function EmailModal({
  visible,
  onClose,
  onSend,
  title,
  description,
}: EmailModalProps) {
  const { colors } = useSafeTheme();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "flex-end",
    },
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    content: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingTop: 24,
      paddingHorizontal: 24,
      paddingBottom: Platform.OS === "ios" ? 40 : 24,
      maxHeight: "50%",
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 16,
    },
    title: {
      ...typography.styles.h4,
      color: colors.text,
    },
    closeButton: {
      padding: 4,
    },
    description: {
      ...typography.styles.body,
      color: colors.secondary,
      marginBottom: 24,
    },
    inputContainer: {
      marginBottom: 24,
    },
    actions: {
      flexDirection: "row",
      gap: 12,
    },
    cancelButton: {
      flex: 1,
    },
    sendButton: {
      flex: 1,
    },
  });

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSend = async () => {
    if (!email.trim()) {
      Alert.alert(
        I18n.t("pets.profile.emailRequired"),
        I18n.t("pets.profile.emailRequiredMessage")
      );
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert(
        I18n.t("pets.profile.invalidEmail"),
        I18n.t("pets.profile.invalidEmailMessage")
      );
      return;
    }

    // Show instruction before opening email
    Alert.alert(
      "Send Record",
      "This will open your email app with the record attached. Please review the message and tap 'Send' in your email app to complete sending.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Open Email",
          onPress: async () => {
            setLoading(true);
            try {
              await onSend(email);
              setEmail("");
              onClose();
            } catch (error) {
              console.error("Failed to send email:", error);
              Alert.alert(
                "Error",
                "Failed to open email. Please try again or check your email settings."
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleClose = () => {
    setEmail("");
    onClose();
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={handleClose}
      accessibilityViewIsModal={true}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={handleClose}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
        />
        <View
          style={styles.content}
          accessible={true}
          accessibilityRole="alert"
          accessibilityLabel={title || I18n.t("pets.profile.shareRecords")}
        >
          <View style={styles.header}>
            <Text style={styles.title}>
              {title || I18n.t("pets.profile.shareRecords")}
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Close modal"
              accessibilityHint="Closes the email sharing dialog"
            >
              <Ionicons name="close" size={24} color={colors.secondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.description}>
            {description || I18n.t("pets.profile.shareRecordsDescription")}
          </Text>

          <View style={styles.inputContainer}>
            <Input
              label={I18n.t("pets.profile.emailAddress")}
              placeholder={I18n.t("pets.profile.emailPlaceholder")}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus
              accessibilityLabel="Email address input"
              accessibilityHint="Enter the email address to send pet records to"
            />
          </View>

          <View style={styles.actions}>
            <Button
              title={I18n.t("common.cancel")}
              onPress={handleClose}
              variant="secondary"
              style={styles.cancelButton}
            />
            <Button
              title={I18n.t("pets.profile.send")}
              onPress={handleSend}
              loading={loading}
              style={styles.sendButton}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
