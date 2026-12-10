import { useCallback, useEffect, useState } from 'react';
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

export const useDateTimeFormatting = () => {
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  const formatDateTime = useCallback((date: Date): string => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const reminderDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const diffMs = reminderDate.getTime() - today.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    const timeString = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

    // For overdue reminders, show the actual date and time
    if (diffDays < 0) {
      if (diffDays === -1) {
        return `${I18n.t("pets.dateTime.yesterday")} ${I18n.t("pets.dateTime.at")} ${timeString}`;
      } else {
        return date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        });
      }
    } else if (diffDays === 0) {
      return `${I18n.t("pets.dateTime.today")} ${I18n.t("pets.dateTime.at")} ${timeString}`;
    } else if (diffDays === 1) {
      return `${I18n.t("pets.dateTime.tomorrow")} ${I18n.t("pets.dateTime.at")} ${timeString}`;
    } else if (diffDays <= 7) {
      return I18n.t("pets.dateTime.inDays", { days: diffDays });
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    }
  }, []);

  return { formatDateTime };
};