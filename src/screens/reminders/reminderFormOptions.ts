import I18n from "@/src/i18n/i18n";

// Helper functions for translated constants
export const getReminderTypes = () =>
  [
    {
      id: "vet_appointment",
      label: I18n.t("reminders.types.vetAppointment"),
      icon: "medical",
    },
    {
      id: "medication",
      label: I18n.t("reminders.types.medication"),
      icon: "medical-outline",
    },
    { id: "flea_tick", label: I18n.t("reminders.types.fleaTick"), icon: "bug" },
    { id: "grooming", label: I18n.t("reminders.types.grooming"), icon: "cut" },
    {
      id: "vaccination",
      label: I18n.t("reminders.types.vaccination"),
      icon: "shield-checkmark",
    },
    {
      id: "other",
      label: I18n.t("reminders.types.other"),
      icon: "ellipsis-horizontal",
    },
  ] as const;

export const getRecurringOptions = () =>
  [
    { id: "none", label: I18n.t("reminders.frequencies.oneTime") },
    { id: "daily", label: I18n.t("reminders.frequencies.daily") },
    { id: "weekly", label: I18n.t("reminders.frequencies.weekly") },
    { id: "monthly", label: I18n.t("reminders.frequencies.monthly") },
    { id: "yearly", label: I18n.t("reminders.frequencies.yearly") },
    { id: "custom", label: I18n.t("reminders.frequencies.custom") },
  ] as const;

export const getReminderTimeOptions = () =>
  [
    {
      id: "none",
      label: I18n.t("reminders.reminderTime.atEventTime"),
      value: null,
    },
    {
      id: "15_min",
      label: I18n.t("reminders.reminderTime.fifteenMinutes"),
      value: 15,
    },
    {
      id: "30_min",
      label: I18n.t("reminders.reminderTime.thirtyMinutes"),
      value: 30,
    },
    {
      id: "1_hour",
      label: I18n.t("reminders.reminderTime.oneHour"),
      value: 60,
    },
    {
      id: "2_hours",
      label: I18n.t("reminders.reminderTime.twoHours"),
      value: 120,
    },
    {
      id: "1_day",
      label: I18n.t("reminders.reminderTime.oneDay"),
      value: 1440,
    },
    {
      id: "2_days",
      label: I18n.t("reminders.reminderTime.twoDays"),
      value: 2880,
    },
    {
      id: "1_week",
      label: I18n.t("reminders.reminderTime.oneWeek"),
      value: 10080,
    },
  ] as const;

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};
