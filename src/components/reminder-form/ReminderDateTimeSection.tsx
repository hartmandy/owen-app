import I18n from "@/src/i18n/i18n";
import { AddEditReminderScreenStyles } from "@/src/screens/reminders/AddEditReminderScreen.styles";
import { formatDate, formatTime } from "@/src/screens/reminders/reminderFormOptions";
import { ThemeColors } from "@/src/types/theme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ReminderDateTimeSectionProps {
  styles: AddEditReminderScreenStyles;
  colors: ThemeColors;
  dueDate: Date;
  dueTime: Date;
  onDatePress: () => void;
  onTimePress: () => void;
}

export function ReminderDateTimeSection({
  styles,
  colors,
  dueDate,
  dueTime,
  onDatePress,
  onTimePress,
}: ReminderDateTimeSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        {I18n.t("reminders.when")}
      </Text>

      <View style={styles.dateTimeRow}>
        <TouchableOpacity
          style={[styles.dateTimeButton, styles.dateButton]}
          onPress={onDatePress}
        >
          <Ionicons
            name="calendar-outline"
            size={20}
            color={colors.secondary}
          />
          <Text style={styles.dateTimeButtonText}>
            {formatDate(dueDate)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.dateTimeButton, styles.timeButton]}
          onPress={onTimePress}
        >
          <Ionicons
            name="time-outline"
            size={20}
            color={colors.secondary}
          />
          <Text style={styles.dateTimeButtonText}>
            {formatTime(dueTime)}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
