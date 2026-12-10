import I18n from "@/src/i18n/i18n";
import { ProfileScreenStyles } from "@/src/screens/ProfileScreen.styles";
import { ThemeColors } from "@/src/types/theme";
import React from "react";
import { Switch, Text, View } from "react-native";

interface NotificationSettingsSectionProps {
  styles: ProfileScreenStyles;
  colors: ThemeColors;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  badgeEnabled: boolean;
  onNotificationsToggle: (value: boolean) => void;
  onSoundToggle: (value: boolean) => void;
  onBadgeToggle: (value: boolean) => void;
}

export function NotificationSettingsSection({
  styles,
  colors,
  notificationsEnabled,
  soundEnabled,
  badgeEnabled,
  onNotificationsToggle,
  onSoundToggle,
  onBadgeToggle,
}: NotificationSettingsSectionProps) {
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
      <Text style={styles.sectionTitle}>
        {I18n.t("profile.notifications")}
      </Text>

      <View style={styles.settingRow}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingLabel}>
            {I18n.t("profile.pushNotifications")}
          </Text>
          <Text style={styles.settingDescription}>
            {I18n.t("profile.pushNotificationsDescription")}
          </Text>
        </View>
        <Switch
          value={notificationsEnabled}
          onValueChange={onNotificationsToggle}
          trackColor={{ false: colors.borderLight, true: colors.accent }}
          thumbColor={
            notificationsEnabled ? colors.primary : colors.secondary
          }
        />
      </View>

      <View style={styles.settingRow}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingLabel}>
            {I18n.t("profile.sound")}
          </Text>
          <Text style={styles.settingDescription}>
            {I18n.t("profile.soundDescription")}
          </Text>
        </View>
        <Switch
          value={soundEnabled}
          onValueChange={onSoundToggle}
          trackColor={{ false: colors.borderLight, true: colors.accent }}
          thumbColor={soundEnabled ? colors.primary : colors.secondary}
        />
      </View>

      <View style={[styles.settingRow, styles.lastSettingRow]}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingLabel}>
            {I18n.t("profile.badgeCount")}
          </Text>
          <Text style={styles.settingDescription}>
            {I18n.t("profile.badgeCountDescription")}
          </Text>
        </View>
        <Switch
          value={badgeEnabled}
          onValueChange={onBadgeToggle}
          trackColor={{ false: colors.borderLight, true: colors.accent }}
          thumbColor={badgeEnabled ? colors.primary : colors.secondary}
        />
      </View>
    </View>
  );
}
