import { getcolorWithOpacity } from "@/src/constants/colors";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { useDateTimeFormatting } from "@/src/hooks/useDateTimeFormatting";
import I18n from "@/src/i18n/i18n";
import { usePetStore } from "@/src/store/usePetStore";
import { Reminder } from "@/src/types";
import {
  getReminderTypeColor,
  getReminderTypeIcon,
} from "@/src/utils/reminderUtils";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface ReminderCardProps {
  reminder: Reminder;
  onComplete: (id: string) => void;
  onEdit: (reminder: Reminder) => void;
  onUncomplete?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function ReminderCard({
  reminder,
  onComplete,
  onEdit,
  onUncomplete,
  onDelete,
}: ReminderCardProps) {
  const { colors } = useSafeTheme();
  const pets = usePetStore((state) => state.pets);
  const { formatDateTime } = useDateTimeFormatting();

  const styles = StyleSheet.create({
    reminderCard: {
      backgroundColor: colors.background,
      borderRadius: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    reminderCardOverdue: {
      borderColor: colors.error,
      backgroundColor: getcolorWithOpacity(colors.error, 0.1),
    },
    reminderCardToday: {
      borderColor: colors.borderFocus,
      borderWidth: 2,
      backgroundColor: getcolorWithOpacity(colors.accent, 0.1),
    },
    reminderCardCompleted: {
      opacity: 0.6,
    },
    reminderHeader: {
      flexDirection: "row",
      padding: 16,
      alignItems: "flex-start",
    },
    reminderIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.backgroundTertiary,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    reminderContent: {
      flex: 1,
    },
    recurringBadge: {
      marginLeft: 8,
    },
    actionRow: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingHorizontal: 16,
      paddingVertical: 12,
      alignItems: "center",
    },
    completeButton: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.primary,
      gap: 6,
    },
    completeButtonText: {
      ...typography.styles.label,
      color: colors.textInverse,
    },
    completedRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    completedStatus: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    completedText: {
      ...typography.styles.label,
      color: colors.statusCompleted,
    },
    completedActions: {
      flexDirection: "row",
      gap: 8,
    },
    uncompleteButton: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: colors.buttonSecondary,
      gap: 4,
    },
    uncompleteButtonText: {
      ...typography.styles.label,
      color: colors.text,
      fontSize: 12,
    },
    deleteButton: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: colors.error,
      gap: 4,
    },
    deleteButtonText: {
      ...typography.styles.label,
      color: colors.textInverse,
      fontSize: 12,
    },
    reminderTitle: {
      ...typography.styles.body,
      fontFamily: typography.body.semiBold,
      color: colors.primary,
      marginBottom: 4,
    },
    reminderPet: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      marginBottom: 4,
    },
    reminderTime: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    reminderTimeOverdue: {
      color: colors.error,
      fontFamily: typography.body.semiBold,
    },
    reminderDescription: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      marginTop: 8,
    },
  });

  // Get pet names for display
  let petNames: string[] = [];
  if (reminder.petIds && reminder.petIds.length > 0) {
    petNames = reminder.petIds
      .map(petId => pets.find(p => p.id === petId)?.name)
      .filter((name): name is string => name !== undefined);
  } else if (reminder.petId) {
    const petName = pets.find(p => p.id === reminder.petId)?.name;
    if (petName) petNames = [petName];
  }
  
  const petNamesString = petNames.length > 0 
    ? petNames.length === 1 
      ? petNames[0]
      : petNames.length === 2
        ? `${petNames[0]} & ${petNames[1]}`
        : `${petNames.slice(0, -1).join(', ')} & ${petNames[petNames.length - 1]}`
    : I18n.t("reminders.unknownPet");
    
  const isOverdue = reminder.dueDate < new Date() && !reminder.isCompleted;

  // Check if reminder is today
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const reminderDate = new Date(
    reminder.dueDate.getFullYear(),
    reminder.dueDate.getMonth(),
    reminder.dueDate.getDate()
  );
  const isToday =
    reminderDate.getTime() === today.getTime() && !reminder.isCompleted;

  return (
    <TouchableOpacity
      style={[
        styles.reminderCard,
        isOverdue && styles.reminderCardOverdue,
        isToday && !isOverdue && styles.reminderCardToday,
        reminder.isCompleted && styles.reminderCardCompleted,
      ]}
      onPress={() => onEdit(reminder)}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`${reminder.title} reminder for ${petNamesString}`}
      accessibilityHint={`${
        reminder.isCompleted ? "Completed" : isOverdue ? "Overdue" : "Upcoming"
      } reminder. Tap to edit.`}
      accessibilityState={{
        disabled: false,
        selected: false,
      }}
    >
      <View style={styles.reminderHeader}>
        <View style={styles.reminderIconContainer}>
          <Ionicons
            name={getReminderTypeIcon(reminder.type) as any}
            size={20}
            color={getReminderTypeColor(reminder.type)}
          />
        </View>
        <View style={styles.reminderContent}>
          <Text style={styles.reminderTitle}>{reminder.title}</Text>
          <Text style={styles.reminderPet}>
            {petNamesString}
          </Text>
          <Text
            style={[
              styles.reminderTime,
              isOverdue && styles.reminderTimeOverdue,
            ]}
          >
            {formatDateTime(reminder.dueDate)}
          </Text>
          {reminder.description && (
            <Text style={styles.reminderDescription}>
              {reminder.description}
            </Text>
          )}
        </View>
        {reminder.isRecurring && (
          <View style={styles.recurringBadge}>
            <Ionicons name="repeat" size={16} color={colors.secondary} />
          </View>
        )}
      </View>
      {!reminder.isCompleted && (
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.completeButton}
            onPress={(e) => {
              e.stopPropagation();
              onComplete(reminder.id);
            }}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={`Mark ${reminder.title} as complete`}
            accessibilityHint="Marks this reminder as completed"
          >
            <Ionicons name="checkmark" size={20} color={colors.textInverse} />
            <Text style={styles.completeButtonText}>
              {I18n.t("reminders.markComplete")}
            </Text>
          </TouchableOpacity>
        </View>
      )}
      {reminder.isCompleted && (
        <View style={styles.completedRow}>
          <View style={styles.completedStatus}>
            <Ionicons
              name="checkmark-circle"
              size={20}
              color={colors.statusCompleted}
            />
            <Text style={styles.completedText}>
              {I18n.t("reminders.completed")}
            </Text>
          </View>
          {(onUncomplete || onDelete) && (
            <View style={styles.completedActions}>
              {onUncomplete && (
                <TouchableOpacity
                  style={styles.uncompleteButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    onUncomplete(reminder.id);
                  }}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={`Mark ${reminder.title} as incomplete`}
                  accessibilityHint="Marks this reminder as incomplete again"
                >
                  <Ionicons name="arrow-undo" size={14} color={colors.text} />
                  <Text style={styles.uncompleteButtonText}>
                    {I18n.t("reminders.uncomplete")}
                  </Text>
                </TouchableOpacity>
              )}
              {onDelete && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    onDelete(reminder.id);
                  }}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${reminder.title} reminder`}
                  accessibilityHint="Permanently deletes this reminder"
                >
                  <Ionicons name="trash" size={14} color={colors.textInverse} />
                  <Text style={styles.deleteButtonText}>
                    {I18n.t("common.delete")}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}
