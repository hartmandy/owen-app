import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n from "@/src/i18n/i18n";
import { languagePreferenceService } from "@/src/services/languagePreferenceService";
import { useUserStore } from "@/src/store/useUserStore";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { PawLoadingIndicator } from "./PawLoadingIndicator";

interface Language {
  code: string;
  name: string;
  nativeName: string;
}

const languages: Language[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "es", name: "Spanish", nativeName: "Español" },
  { code: "fr", name: "French", nativeName: "Français" },
  { code: "it", name: "Italian", nativeName: "Italiano" },
  { code: "zh", name: "Chinese", nativeName: "中文" },
];

interface LanguageSwitcherProps {
  variant?: "inline" | "button";
}

export function LanguageSwitcher({
  variant = "inline",
}: LanguageSwitcherProps) {
  const { colors } = useSafeTheme();
  const [showModal, setShowModal] = useState(false);
  const [isChangingLanguage, setIsChangingLanguage] = useState(false);

  const styles = getStyles(colors);

  const currentLanguage =
    languages.find((lang) => lang.code === (I18n.locale || "en")) ||
    languages[0];

  const handleLanguageChange = async (languageCode: string) => {
    if (languageCode === (I18n.locale || "en")) {
      setShowModal(false);
      return;
    }

    try {
      setIsChangingLanguage(true);
      const currentUser = useUserStore.getState().user;

      if (currentUser) {
        await languagePreferenceService.updateUserLanguagePreference(
          languageCode
        );
      } else {
        I18n.locale = languageCode;
      }
      await new Promise((resolve) => setTimeout(resolve, 300));

      setShowModal(false);
    } catch (error) {
      console.error("Failed to change language:", error);
      I18n.locale = languageCode;
      setShowModal(false);
    } finally {
      setIsChangingLanguage(false);
    }
  };

  if (variant === "button") {
    return (
      <>
        <TouchableOpacity
          style={[styles.button, isChangingLanguage && styles.buttonDisabled]}
          onPress={() => setShowModal(true)}
          disabled={isChangingLanguage}
        >
          <Ionicons name="language" size={20} color={colors.text} />
          <Text style={styles.buttonText}>{currentLanguage.nativeName}</Text>
          {isChangingLanguage ? (
            <PawLoadingIndicator size="small" />
          ) : (
            <Ionicons name="chevron-down" size={16} color={colors.text} />
          )}
        </TouchableOpacity>

        <Modal
          visible={showModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowModal(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setShowModal(false)}
          >
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select Language</Text>
              {isChangingLanguage ? (
                <View style={styles.loadingContainer}>
                  <PawLoadingIndicator size="large" />
                  <Text style={styles.loadingText}>Changing language...</Text>
                </View>
              ) : (
                <FlatList
                  data={languages}
                  keyExtractor={(item) => item.code}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.languageItem,
                        item.code === I18n.locale && styles.selectedLanguage,
                      ]}
                      onPress={() => handleLanguageChange(item.code)}
                    >
                      <Text
                        style={[
                          styles.languageText,
                          item.code === I18n.locale &&
                            styles.selectedLanguageText,
                        ]}
                      >
                        {item.nativeName}
                      </Text>
                      {item.code === I18n.locale && (
                        <Ionicons
                          name="checkmark"
                          size={20}
                          color={colors.accent}
                        />
                      )}
                    </TouchableOpacity>
                  )}
                />
              )}
            </View>
          </TouchableOpacity>
        </Modal>
      </>
    );
  }

  return (
    <View style={styles.inlineContainer}>
      {isChangingLanguage ? (
        <View style={styles.inlineLoadingContainer}>
          <PawLoadingIndicator size="small" />
          <Text style={styles.inlineLoadingText}>Changing...</Text>
        </View>
      ) : (
        languages.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            style={[
              styles.inlineItem,
              lang.code === I18n.locale && styles.selectedInlineItem,
            ]}
            onPress={() => handleLanguageChange(lang.code)}
          >
            <Text
              style={[
                styles.inlineText,
                lang.code === I18n.locale && styles.selectedInlineText,
              ]}
            >
              {lang.code.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))
      )}
    </View>
  );
}

const getStyles = (colors: any) =>
  StyleSheet.create({
    button: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      backgroundColor: colors.backgroundSecondary,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 8,
    },
    buttonText: {
      ...typography.styles.body,
      color: colors.text,
      flex: 1,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "center",
      alignItems: "center",
    },
    modalContent: {
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      padding: 16,
      width: "80%",
      maxWidth: 300,
    },
    modalTitle: {
      ...typography.styles.h4,
      color: colors.text,
      marginBottom: 16,
      textAlign: "center",
    },
    languageItem: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
    },
    selectedLanguage: {
      backgroundColor: colors.backgroundSecondary,
    },
    languageText: {
      ...typography.styles.body,
      color: colors.text,
      flex: 1,
    },
    selectedLanguageText: {
      color: colors.text,
      fontWeight: "bold",
    },
    inlineContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
    },
    inlineItem: {
      paddingVertical: 4,
      paddingHorizontal: 8,
    },
    selectedInlineItem: {
      borderBottomWidth: 2,
      borderBottomColor: colors.accent,
    },
    inlineText: {
      ...typography.styles.bodySmall,
      color: colors.textSecondary,
    },
    selectedInlineText: {
      color: colors.text,
      fontWeight: "600",
    },
    buttonDisabled: {
      opacity: 0.7,
    },
    loadingContainer: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 32,
      gap: 12,
    },
    loadingText: {
      ...typography.styles.body,
      color: colors.textSecondary,
    },
    inlineLoadingContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    inlineLoadingText: {
      ...typography.styles.bodySmall,
      color: colors.textSecondary,
    },
  });
