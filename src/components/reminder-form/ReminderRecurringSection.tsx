import { Input } from "@/src/components/Input";
import I18n from "@/src/i18n/i18n";
import { AddEditReminderScreenStyles } from "@/src/screens/reminders/AddEditReminderScreen.styles";
import { getRecurringOptions } from "@/src/screens/reminders/reminderFormOptions";
import { Reminder } from "@/src/types";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ReminderRecurringSectionProps {
  styles: AddEditReminderScreenStyles;
  recurringOptions: ReturnType<typeof getRecurringOptions>;
  recurringOption: "none" | Reminder["recurringInterval"];
  setRecurringOption: (value: "none" | Reminder["recurringInterval"]) => void;
  customDays: string;
  setCustomDays: (value: string) => void;
}

export function ReminderRecurringSection({
  styles,
  recurringOptions,
  recurringOption,
  setRecurringOption,
  customDays,
  setCustomDays,
}: ReminderRecurringSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        {I18n.t("reminders.repeat")}
      </Text>
      {recurringOptions.map((option) => (
        <TouchableOpacity
          key={option.id}
          style={[
            styles.recurringOption,
            recurringOption === option.id &&
              styles.recurringOptionSelected,
          ]}
          onPress={() => setRecurringOption(option.id as any)}
        >
          <View
            style={[
              styles.radioButton,
              recurringOption === option.id &&
                styles.radioButtonSelected,
            ]}
          />
          <Text style={styles.recurringOptionText}>{option.label}</Text>
        </TouchableOpacity>
      ))}

      {recurringOption === "custom" && (
        <Input
          label={I18n.t("reminders.customDaysLabel")}
          placeholder={I18n.t("reminders.customDaysPlaceholder")}
          value={customDays}
          onChangeText={setCustomDays}
          keyboardType="numeric"
          containerStyle={styles.customIntervalInput}
        />
      )}
    </View>
  );
}
