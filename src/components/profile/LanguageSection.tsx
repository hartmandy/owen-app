import { LanguageSwitcher } from "@/src/components/LanguageSwitcher";
import I18n from "@/src/i18n/i18n";
import { ProfileScreenStyles } from "@/src/screens/ProfileScreen.styles";
import { ThemeColors } from "@/src/types/theme";
import React from "react";
import { Text, View } from "react-native";

interface LanguageSectionProps {
  styles: ProfileScreenStyles;
  colors: ThemeColors;
}

export function LanguageSection({ styles, colors }: LanguageSectionProps) {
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
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        {I18n.t("profile.language")}
      </Text>
      <View style={styles.languageSwitcherRow}>
        <LanguageSwitcher variant="button" />
      </View>
    </View>
  );
}
