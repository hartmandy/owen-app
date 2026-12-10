import { Accordion } from "@/src/components/Accordion";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { Pet, Reminder } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View, Image } from "react-native";
import { useDateTimeFormatting } from "@/src/hooks/useDateTimeFormatting";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface PetRemindersAccordionProps {
  pet: Pet;
  reminders: Reminder[];
  navigation: any;
}

interface ReminderCardProps {
  reminder: Reminder;
  onPress: () => void;
}

function ReminderCard({ reminder, onPress }: ReminderCardProps) {
  const { colors } = useSafeTheme();
  const styles = createStyles(colors);
  const isOverdue = reminder.dueDate < new Date() && !reminder.isCompleted;
  const { formatDateTime } = useDateTimeFormatting();

  const getTypeIcon = (type: Reminder["type"]): string => {
    switch (type) {
      case "vet_appointment":
        return "medical";
      case "medication":
        return "medical-outline";
      case "flea_tick":
        return "bug";
      case "grooming":
        return "cut";
      case "vaccination":
        return "shield-checkmark";
      case "birthday":
        return "gift";
      default:
        return "ellipsis-horizontal";
    }
  };

  const getTypecolor = (type: Reminder["type"]): string => {
    switch (type) {
      case "vet_appointment":
        return "#DC2626";
      case "medication":
        return "#059669";
      case "flea_tick":
        return "#D97706";
      case "grooming":
        return "#7C3AED";
      case "vaccination":
        return "#2563EB";
      case "birthday":
        return "#EC4899";
      default:
        return "#6B7280";
    }
  };


  return (
    <TouchableOpacity
      style={[
        styles.reminderCard,
        isOverdue && styles.reminderCardOverdue,
        reminder.isCompleted && styles.reminderCardCompleted,
      ]}
      onPress={onPress}
    >
      <View style={styles.reminderHeader}>
        <View style={styles.reminderIconContainer}>
          <Ionicons
            name={getTypeIcon(reminder.type) as any}
            size={20}
            color={getTypecolor(reminder.type)}
          />
        </View>
        <View style={styles.reminderContent}>
          <Text style={styles.reminderTitle}>{reminder.title}</Text>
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
        <View style={styles.reminderBadges}>
          {reminder.isRecurring && (
            <Ionicons name="repeat" size={16} color={colors.secondary} />
          )}
          {reminder.isCompleted && (
            <Ionicons
              name="checkmark-circle"
              size={20}
              color={colors.statusCompleted}
            />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export function PetRemindersAccordion({ pet, reminders, navigation }: PetRemindersAccordionProps) {
  const { colors } = useSafeTheme();
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  const styles = createStyles(colors);

  // Sort reminders: incomplete upcoming first (by due date), then completed
  const sortedReminders = [...reminders].sort((a, b) => {
    // Incomplete reminders come first
    if (a.isCompleted !== b.isCompleted) {
      return a.isCompleted ? 1 : -1;
    }
    // For incomplete reminders, sort by due date (soonest first)
    // For completed reminders, sort by due date (most recent first)
    const dateA = new Date(a.dueDate).getTime();
    const dateB = new Date(b.dueDate).getTime();
    return a.isCompleted ? dateB - dateA : dateA - dateB;
  });

  return (
    <Accordion title={I18n.t("pets.petReminders.title")} icon="alarm-outline" defaultOpen={false}>
      {reminders.length === 0 ? (
        <View style={styles.emptyRecords}>
          <Image
            source={require("@/assets/images/alert.png")}
            style={styles.emptyReminderIcon}
            resizeMode="contain"
          />
          <Text style={styles.emptyText}>{I18n.t("pets.petReminders.noReminders")}</Text>
          <TouchableOpacity
            style={styles.addRecordButton}
            onPress={() =>
              navigation?.getParent()?.navigate("Reminders", { 
                screen: "CreateReminder", 
                params: { petId: pet.id } 
              })
            }
          >
            <Ionicons
              name="add-circle-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.addRecordText}>{I18n.t("pets.petReminders.addFirstReminder")}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View>
          {sortedReminders.slice(0, 2).map((reminder) => (
            <ReminderCard
              key={reminder.id}
              reminder={reminder}
              onPress={() => {
                try {
                  const parent = navigation?.getParent();
                  if (parent && reminder.id) {
                    // Add a small delay to ensure proper navigation timing on Android
                    setTimeout(() => {
                      parent.navigate("Reminders", {
                        screen: reminder.isCompleted ? "ViewReminder" : "EditReminder",
                        params: { reminderId: reminder.id }
                      });
                    }, 100);
                  }
                } catch (error) {
                  console.error('Navigation error:', error);
                }
              }}
            />
          ))}
          <View style={styles.addReminderContainer}>
            <TouchableOpacity
              style={styles.addReminderButton}
              onPress={() =>
                navigation?.getParent()?.navigate("Reminders", { 
                  screen: "CreateReminder", 
                  params: { petId: pet.id } 
                })
              }
            >
              <Ionicons
                name="add-circle-outline"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.addRecordText}>{I18n.t("pets.petReminders.addReminder")}</Text>
            </TouchableOpacity>
          </View>

          {reminders.length > 2 && (
            <TouchableOpacity
              style={styles.viewAllRecords}
              onPress={() => {
                try {
                  const parent = navigation?.getParent();
                  if (parent && pet.id) {
                    // Add a small delay to ensure proper navigation timing on Android
                    setTimeout(() => {
                      parent.navigate("Reminders", {
                        screen: "RemindersList",
                        params: { petId: pet.id }
                      });
                    }, 100);
                  }
                } catch (error) {
                  console.error('Navigation error:', error);
                }
              }}
            >
              <Text style={styles.viewAllText}>{I18n.t("pets.petReminders.viewAllReminders")}</Text>
              <Ionicons
                name="arrow-forward"
                size={20}
                color={colors.primary}
              />
            </TouchableOpacity>
          )}
        </View>
      )}
    </Accordion>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  emptyRecords: {
    alignItems: "center",
    paddingVertical: 32,
  },
  emptyReminderIcon: {
    width: 48,
    height: 48,
    opacity: 0.3,
  },
  emptyText: {
    fontSize: 16,
    color: colors.secondary,
    marginTop: 12,
    marginBottom: 20,
  },
  addRecordButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.buttonSecondary,
    borderRadius: 20,
  },
  addRecordText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginLeft: 6,
  },
  addReminderContainer: {
    alignItems: "center",
    marginTop: 16,
  },
  addReminderButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.buttonSecondary,
    borderRadius: 20,
    minWidth: 120,
    justifyContent: "center",
  },
  viewAllRecords: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    marginTop: 8,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginRight: 6,
  },
  // Reminder Card Styles
  reminderCard: {
    backgroundColor: colors.background,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: "hidden",
  },
  reminderCardOverdue: {
    borderColor: colors.statusOverdue,
    backgroundColor: colors.background,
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
    backgroundColor: colors.buttonSecondary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  reminderContent: {
    flex: 1,
  },
  reminderBadges: {
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  reminderTime: {
    fontSize: 14,
    color: colors.secondary,
  },
  reminderTimeOverdue: {
    color: colors.statusOverdue,
    fontWeight: "500",
  },
  reminderDescription: {
    fontSize: 14,
    color: colors.secondary,
    marginTop: 8,
    lineHeight: 20,
  },
});