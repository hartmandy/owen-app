import I18n from "@/src/i18n/i18n";
import { ProfileScreenStyles } from "@/src/screens/ProfileScreen.styles";
import { ThemeColors } from "@/src/types/theme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface AboutSectionProps {
  styles: ProfileScreenStyles;
  colors: ThemeColors;
  onEmailSupport: () => void;
}

export function AboutSection({
  styles,
  colors,
  onEmailSupport,
}: AboutSectionProps) {
  return (
    <View
      style={[
        styles.section,
        {
          backgroundColor: colors.background,
          borderColor: colors.borderLight,
        },
      ]}
    >
      <Text style={styles.sectionTitle}>{I18n.t("profile.about")}</Text>

      <TouchableOpacity
        style={styles.supportButton}
        onPress={onEmailSupport}
      >
        <View style={styles.supportButtonContent}>
          <Ionicons
            name="mail-outline"
            size={24}
            color={colors.primary}
          />
          <Text style={styles.supportButtonText}>
            {I18n.t("profile.emailSupport")}
          </Text>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.secondary}
          />
        </View>
      </TouchableOpacity>
    </View>
  );
}
