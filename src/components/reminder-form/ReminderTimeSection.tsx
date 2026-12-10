import I18n from "@/src/i18n/i18n";
import { AddEditReminderScreenStyles } from "@/src/screens/reminders/AddEditReminderScreen.styles";
import { getReminderTimeOptions } from "@/src/screens/reminders/reminderFormOptions";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ReminderTimeSectionProps {
  styles: AddEditReminderScreenStyles;
  reminderTimeOptions: ReturnType<typeof getReminderTimeOptions>;
  reminderTimeOption: string;
  setReminderTimeOption: (value: string) => void;
}

export function ReminderTimeSection({
  styles,
  reminderTimeOptions,
  reminderTimeOption,
  setReminderTimeOption,
}: ReminderTimeSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        {I18n.t("reminders.remindMe")}
      </Text>
      <Text style={styles.sectionSubtitle}>
        {I18n.t("reminders.remindMeDescription")}
      </Text>
      {reminderTimeOptions.map((option) => (
        <TouchableOpacity
          key={option.id}
          style={[
            styles.reminderTimeOption,
            reminderTimeOption === option.id &&
              styles.reminderTimeOptionSelected,
          ]}
          onPress={() => setReminderTimeOption(option.id)}
        >
          <View
            style={[
              styles.radioButton,
              reminderTimeOption === option.id &&
                styles.radioButtonSelected,
            ]}
          />
          <Text style={styles.reminderTimeOptionText}>
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
