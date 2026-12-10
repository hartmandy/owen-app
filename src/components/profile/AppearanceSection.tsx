import I18n from "@/src/i18n/i18n";
import { ProfileScreenStyles } from "@/src/screens/ProfileScreen.styles";
import { ThemeColors } from "@/src/types/theme";
import React from "react";
import { Switch, Text, View } from "react-native";

interface AppearanceSectionProps {
  styles: ProfileScreenStyles;
  colors: ThemeColors;
  isDark: boolean;
  toggleTheme: () => void;
}

export function AppearanceSection({
  styles,
  colors,
  isDark,
  toggleTheme,
}: AppearanceSectionProps) {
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
        {I18n.t("profile.appearance")}
      </Text>

      <View style={[styles.settingRow, styles.lastSettingRow]}>
        <View style={styles.settingInfo}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>
            {isDark ? I18n.t("profile.dark") : I18n.t("profile.light")}
          </Text>
          <Text
            style={[
              styles.settingDescription,
              { color: colors.textSecondary },
            ]}
          >
            {isDark ? I18n.t("profile.switchToLight") : I18n.t("profile.switchToDark")} {I18n.t("profile.appearanceDescription")}
          </Text>
        </View>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          trackColor={{ false: colors.borderLight, true: colors.accent }}
          thumbColor={isDark ? colors.primary : colors.secondary}
          accessible={true}
          accessibilityRole="switch"
          accessibilityLabel={
            isDark ? I18n.t("profile.dark") + " mode enabled" : I18n.t("profile.light") + " mode enabled"
          }
          accessibilityHint={
            isDark ? I18n.t("profile.switchToLight") : I18n.t("profile.switchToDark")
          }
        />
      </View>
    </View>
  );
}
