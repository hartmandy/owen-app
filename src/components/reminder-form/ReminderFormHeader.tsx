import I18n from "@/src/i18n/i18n";
import { AddEditReminderScreenStyles } from "@/src/screens/reminders/AddEditReminderScreen.styles";
import { ThemeColors } from "@/src/types/theme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ReminderFormHeaderProps {
  styles: AddEditReminderScreenStyles;
  colors: ThemeColors;
  isEditing: boolean;
  onBack: () => void;
  onDelete: () => void;
}

export function ReminderFormHeader({
  styles,
  colors,
  isEditing,
  onBack,
  onDelete,
}: ReminderFormHeaderProps) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => {
          onBack();
        }}
        style={{ padding: 8 }}
      >
        <Ionicons name="arrow-back" size={24} color={colors.primary} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>
        {isEditing
          ? I18n.t("reminders.editReminder")
          : I18n.t("reminders.newReminder")}
      </Text>
      {isEditing ? (
        <TouchableOpacity onPress={onDelete}>
          <Ionicons
            name="trash-outline"
            size={24}
            color={colors.statusOverdue}
          />
        </TouchableOpacity>
      ) : (
        <View style={{ width: 24 }} />
      )}
    </View>
  );
}
