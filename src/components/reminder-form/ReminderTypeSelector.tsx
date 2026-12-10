import I18n from "@/src/i18n/i18n";
import { AddEditReminderScreenStyles } from "@/src/screens/reminders/AddEditReminderScreen.styles";
import { getReminderTypes } from "@/src/screens/reminders/reminderFormOptions";
import { Reminder } from "@/src/types";
import { ThemeColors } from "@/src/types/theme";
import { getResponsiveButtonGrid } from "@/src/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ReminderTypeSelectorProps {
  styles: AddEditReminderScreenStyles;
  colors: ThemeColors;
  reminderTypes: ReturnType<typeof getReminderTypes>;
  selectedType: Reminder["type"];
  setSelectedType: (type: Reminder["type"]) => void;
  responsiveGrid: ReturnType<typeof getResponsiveButtonGrid>;
}

export function ReminderTypeSelector({
  styles,
  colors,
  reminderTypes,
  selectedType,
  setSelectedType,
  responsiveGrid,
}: ReminderTypeSelectorProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        {I18n.t("reminders.type")}
      </Text>
      <View style={styles.typeGrid}>
        {reminderTypes.map((type) => (
          <TouchableOpacity
            key={type.id}
            style={[
              styles.typeOption,
              {
                width: responsiveGrid.width as any,
                aspectRatio: responsiveGrid.aspectRatio,
                padding: responsiveGrid.padding,
              },
              selectedType === type.id && styles.typeOptionSelected,
            ]}
            onPress={() => setSelectedType(type.id as Reminder["type"])}
          >
            <View style={styles.typeOptionContent}>
              <Ionicons
                name={type.icon as any}
                size={responsiveGrid.iconSize}
                color={
                  selectedType === type.id
                    ? colors.white
                    : colors.secondary
                }
              />
              <Text
                style={[
                  styles.typeOptionText,
                  { marginTop: responsiveGrid.marginTop },
                  selectedType === type.id &&
                    styles.typeOptionTextSelected,
                ]}
              >
                {type.label}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
