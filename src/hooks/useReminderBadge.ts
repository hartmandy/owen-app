import { notificationPreferencesService } from "@/src/services/notificationPreferences";
import { useReminderStore } from "@/src/store/useReminderStore";
import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";

export function useReminderBadge() {
  const [badgeCount, setBadgeCount] = useState(0);
  const upcomingReminders = useReminderStore(
    (state) => state.upcomingReminders
  );
  const overdueReminders = useReminderStore((state) => state.overdueReminders);

  useEffect(() => {
    const calculateBadgeCount = async () => {
      const prefs = notificationPreferencesService.getPreferences();

      if (!prefs.badgeEnabled) {
        setBadgeCount(0);
        Notifications.setBadgeCountAsync(0).catch((error) => {
          console.error("Failed to clear app badge count:", error);
        });
        return;
      }

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const overdueCount = Array.isArray(overdueReminders)
        ? overdueReminders.length
        : 0;

      const todayCount = Array.isArray(upcomingReminders)
        ? upcomingReminders.filter((reminder) => {
            const reminderDate = new Date(reminder.dueDate);
            const reminderDay = new Date(
              reminderDate.getFullYear(),
              reminderDate.getMonth(),
              reminderDate.getDate()
            );
            return reminderDay.getTime() === today.getTime();
          }).length
        : 0;

      const totalCount = overdueCount + todayCount;
      setBadgeCount(totalCount);

      Notifications.setBadgeCountAsync(totalCount).catch((error) => {
        console.error("Failed to set app badge count:", error);
      });
    };

    calculateBadgeCount();
  }, [upcomingReminders, overdueReminders]);

  return badgeCount;
}
