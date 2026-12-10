import { PawLoadingIndicator } from "@/src/components/PawLoadingIndicator";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n from "@/src/i18n/i18n";
import { dataService } from "@/src/services/dataService";
import { usePetStore } from "@/src/store/usePetStore";
import { Reminder } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ViewReminderScreenProps {
  navigation?: any;
  route?: {
    params?: {
      reminderId?: string;
    };
  };
}

export function ViewReminderScreen({
  navigation,
  route,
}: ViewReminderScreenProps) {
  const { colors } = useSafeTheme();
  const reminderId = route?.params?.reminderId;
  const [reminder, setReminder] = useState<Reminder | null>(null);
  const [loading, setLoading] = useState(true);
  const pets = usePetStore((state) => state.pets);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    safeArea: {
      flex: 1,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: {
      ...typography.styles.h4,
      color: colors.primary,
    },
    headerSpacer: {
      width: 24,
    },
    content: {
      flex: 1,
      paddingHorizontal: 24,
    },
    reminderHeader: {
      flexDirection: "row",
      alignItems: "flex-start",
      paddingVertical: 24,
    },
    iconContainer: {
      width: 60,
      height: 60,
      borderRadius: 30,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 16,
    },
    headerContent: {
      flex: 1,
    },
    reminderTitle: {
      ...typography.styles.h2,
      color: colors.primary,
      marginBottom: 4,
    },
    reminderType: {
      ...typography.styles.body,
      color: colors.secondary,
      marginBottom: 8,
    },
    completedBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    completedText: {
      ...typography.styles.label,
      color: colors.success,
    },
    section: {
      marginBottom: 32,
    },
    sectionTitle: {
      ...typography.styles.h4,
      color: colors.primary,
      marginBottom: 16,
    },
    detailRow: {
      marginBottom: 16,
    },
    detailLabel: {
      ...typography.styles.label,
      color: colors.secondary,
      marginBottom: 4,
    },
    detailValue: {
      ...typography.styles.body,
      color: colors.primary,
    },
    recurringInfo: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
  });

  useEffect(() => {
    if (reminderId) {
      loadReminder();
    } else {
      setLoading(false);
    }
  }, [reminderId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadReminder = async () => {
    try {
      setLoading(true);

      const loadedReminder = await dataService.getReminder(reminderId!);

      setReminder(loadedReminder);
    } catch (error) {
      console.error("Error loading reminder:", error);
    } finally {
      setLoading(false);
    }
  };

  // Get pet names for display
  let petNames: string[] = [];
  if (reminder?.petIds && reminder.petIds.length > 0) {
    petNames = reminder.petIds
      .map((petId) => pets.find((p) => p.id === petId)?.name)
      .filter((name): name is string => name !== undefined);
  } else if (reminder?.petId) {
    const petName = pets.find((p) => p.id === reminder.petId)?.name;
    if (petName) petNames = [petName];
  }

  const petNamesString =
    petNames.length > 0
      ? petNames.length === 1
        ? petNames[0]
        : petNames.length === 2
        ? `${petNames[0]} & ${petNames[1]}`
        : `${petNames.slice(0, -1).join(", ")} & ${
            petNames[petNames.length - 1]
          }`
      : I18n.t("reminders.unknownPet");

  if (loading) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View
            style={[
              styles.container,
              { justifyContent: "center", alignItems: "center" },
            ]}
          >
            <PawLoadingIndicator size="large" />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  if (!reminder) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <Text>{I18n.t("reminders.noReminderDataFound")}</Text>
        </SafeAreaView>
      </View>
    );
  }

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
        return colors.reminderVet;
      case "medication":
        return colors.reminderMedication;
      case "flea_tick":
        return colors.reminderFleaTick;
      case "grooming":
        return colors.reminderGrooming;
      case "vaccination":
        return colors.reminderVaccination;
      case "birthday":
        return colors.reminderBirthday;
      default:
        return colors.reminderOther;
    }
  };

  const getTypeLabel = (type: Reminder["type"]): string => {
    switch (type) {
      case "vet_appointment":
        return I18n.t("reminders.types.vetAppointment");
      case "medication":
        return I18n.t("reminders.types.medication");
      case "flea_tick":
        return I18n.t("reminders.types.fleaTick");
      case "grooming":
        return I18n.t("reminders.types.grooming");
      case "vaccination":
        return I18n.t("reminders.types.vaccination");
      case "birthday":
        return I18n.t("reminders.types.birthday");
      default:
        return I18n.t("reminders.types.other");
    }
  };

  const formatDateTime = (date: Date): string => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatCompletedDate = (date: Date): string => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons
            name="arrow-back"
            size={24}
            color={colors.primary}
            onPress={() => navigation.goBack()}
          />
          <Text style={styles.headerTitle}>
            {I18n.t("reminders.reminderDetails")}
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Reminder Header */}
          <View style={styles.reminderHeader}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: getTypecolor(reminder.type) + "20" },
              ]}
            >
              <Ionicons
                name={getTypeIcon(reminder.type) as any}
                size={32}
                color={getTypecolor(reminder.type)}
              />
            </View>
            <View style={styles.headerContent}>
              <Text style={styles.reminderTitle}>{reminder.title}</Text>
              <Text style={styles.reminderType}>
                {getTypeLabel(reminder.type)}
              </Text>
              {reminder.completedAt && (
                <View style={styles.completedBadge}>
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color={colors.success}
                  />
                  <Text style={styles.completedText}>
                    {I18n.t("reminders.completed")}{" "}
                    {formatCompletedDate(reminder.completedAt)}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {I18n.t("reminders.details")}
            </Text>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{I18n.t("reminders.pet")}</Text>
              <Text style={styles.detailValue}>{petNamesString}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                {I18n.t("reminders.originalDueDate")}
              </Text>
              <Text style={styles.detailValue}>
                {formatDateTime(reminder.dueDate)}
              </Text>
            </View>

            {reminder.description && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  {I18n.t("reminders.description")}
                </Text>
                <Text style={styles.detailValue}>{reminder.description}</Text>
              </View>
            )}

            {reminder.isRecurring && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  {I18n.t("reminders.recurring")}
                </Text>
                <View style={styles.recurringInfo}>
                  <Ionicons name="repeat" size={16} color={colors.secondary} />
                  <Text style={styles.detailValue}>
                    {reminder.recurringInterval === "custom"
                      ? I18n.t("reminders.everyXDays", {
                          days: reminder.customIntervalDays,
                        })
                      : reminder.recurringInterval
                      ? I18n.t(
                          `reminders.frequencies.${reminder.recurringInterval}`
                        )
                      : I18n.t("reminders.notSet")}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
