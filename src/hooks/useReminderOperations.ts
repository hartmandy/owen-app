import I18n from "@/src/i18n/i18n";
import { reminderService } from "@/src/services/reminderService";
import { useReminderStore } from "@/src/store/useReminderStore";
import { useUserStore } from "@/src/store/useUserStore";
import { Reminder } from "@/src/types";
import { useCallback } from "react";
import { Alert } from "react-native";

export const useReminderOperations = () => {
  const upcomingReminders = useReminderStore(
    (state) => state.upcomingReminders
  );
  const overdueReminders = useReminderStore((state) => state.overdueReminders);
  const completedReminders = useReminderStore(
    (state) => state.completedReminders
  );
  const user = useUserStore((state) => state.user);

  const loadReminders = useCallback(async () => {
    try {
      if (!user?.id) {
        return;
      }
      
      // Get all reminders from dataService and organize them in the store
      const { dataService } = await import("@/src/services/dataService");
      const allReminders = await dataService.getRemindersByUserId(user.id);
      
      // Categorize reminders
      const now = new Date();
      const upcoming: Reminder[] = [];
      const overdue: Reminder[] = [];
      const completed: Reminder[] = [];
      
      allReminders.forEach(reminder => {
        if (reminder.isCompleted) {
          completed.push(reminder);
        } else if (reminder.dueDate < now) {
          overdue.push(reminder);
        } else {
          upcoming.push(reminder);
        }
      });
      
      // Update the store
      const { useReminderStore } = await import("@/src/store/useReminderStore");
      const store = useReminderStore.getState();
      store.setReminders(allReminders);
      store.setUpcomingReminders(upcoming);
      store.setOverdueReminders(overdue);
      store.setCompletedReminders(completed);
      
    } catch (err) {
      console.error("Failed to load reminders:", err);
    }
  }, [user?.id]);

  const completeReminder = useCallback(
    async (id: string) => {
      const reminder = [
        ...overdueReminders,
        ...upcomingReminders,
        ...completedReminders,
      ].find((r) => r.id === id);
      const reminderTitle = reminder?.title || "this reminder";

      Alert.alert(
        I18n.t("reminders.completeReminderTitle"),
        I18n.t("reminders.completeReminderMessage", { title: reminderTitle }),
        [
          { text: I18n.t("common.cancel"), style: "cancel" },
          {
            text: I18n.t("reminders.complete"),
            style: "default",
            onPress: async () => {
              try {
                await reminderService.completeReminder(id);
                await loadReminders();
              } catch {
                Alert.alert(
                  I18n.t("common.error"),
                  I18n.t("reminders.failedToComplete")
                );
              }
            },
          },
        ]
      );
    },
    [overdueReminders, upcomingReminders, completedReminders, loadReminders]
  );

  const getFilteredReminders = useCallback(
    (filter: "upcoming" | "history") => {
      switch (filter) {
        case "upcoming":
          return [...overdueReminders, ...upcomingReminders];
        case "history":
          return completedReminders;
        default:
          return [...overdueReminders, ...upcomingReminders];
      }
    },
    [overdueReminders, upcomingReminders, completedReminders]
  );

  const uncompleteReminder = useCallback(
    async (id: string) => {
      const reminder = completedReminders.find((r) => r.id === id);
      const reminderTitle = reminder?.title || "this reminder";

      Alert.alert(
        I18n.t("reminders.uncompleteReminderTitle"),
        I18n.t("reminders.uncompleteReminderMessage", { title: reminderTitle }),
        [
          { text: I18n.t("common.cancel"), style: "cancel" },
          {
            text: I18n.t("reminders.uncomplete"),
            style: "default",
            onPress: async () => {
              try {
                await reminderService.uncompleteReminder(id);
                await loadReminders();
              } catch {
                Alert.alert(
                  I18n.t("common.error"),
                  I18n.t("reminders.failedToUncomplete")
                );
              }
            },
          },
        ]
      );
    },
    [completedReminders, loadReminders]
  );

  const deleteReminder = useCallback(
    async (id: string) => {
      const reminder = [
        ...overdueReminders,
        ...upcomingReminders,
        ...completedReminders,
      ].find((r) => r.id === id);
      const reminderTitle = reminder?.title || "this reminder";

      Alert.alert(
        I18n.t("reminders.deleteReminderTitle"),
        I18n.t("reminders.deleteReminderMessage", { title: reminderTitle }),
        [
          { text: I18n.t("common.cancel"), style: "cancel" },
          {
            text: I18n.t("common.delete"),
            style: "destructive",
            onPress: async () => {
              try {
                await reminderService.deleteReminder(id);
                await loadReminders();
              } catch {
                Alert.alert(
                  I18n.t("common.error"),
                  I18n.t("reminders.failedToDelete")
                );
              }
            },
          },
        ]
      );
    },
    [overdueReminders, upcomingReminders, completedReminders, loadReminders]
  );

  const handleEditReminder = useCallback(
    (reminder: Reminder, navigation: any) => {
      if (reminder.isCompleted) {
        navigation.navigate("ViewReminder", { reminderId: reminder.id });
      } else {
        navigation.navigate("EditReminder", { reminderId: reminder.id });
      }
    },
    []
  );

  return {
    loadReminders,
    completeReminder,
    uncompleteReminder,
    deleteReminder,
    getFilteredReminders,
    handleEditReminder,
  };
};
