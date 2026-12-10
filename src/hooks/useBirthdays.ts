import { birthdayReminderService } from "@/src/services/birthdayReminderService";
import { useUserStore } from "@/src/store/useUserStore";
import { Pet } from "@/src/types";
import { useCallback, useEffect, useState } from "react";

interface UpcomingBirthday {
  pet: Pet;
  birthdayDate: Date;
  age: number;
  daysUntil: number;
}

interface TodaysBirthday {
  pet: Pet;
  age: number;
}

export function useBirthdays() {
  const [upcomingBirthdays, setUpcomingBirthdays] = useState<
    UpcomingBirthday[]
  >([]);
  const [todaysBirthdays, setTodaysBirthdays] = useState<TodaysBirthday[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useUserStore((state) => state.user);

  const loadBirthdays = useCallback(async () => {
    if (!user?.id) {
      setUpcomingBirthdays([]);
      setTodaysBirthdays([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const upcoming = await birthdayReminderService.getUpcomingBirthdays(
        user.id,
        14
      );
      const today = upcoming.filter((birthday) => birthday.daysUntil === 0);
      const upcomingOnly = upcoming.filter(
        (birthday) => birthday.daysUntil > 0
      );
      const todaysFormatted = today.map((birthday) => ({
        pet: birthday.pet,
        age: birthday.age,
      }));

      setUpcomingBirthdays(upcomingOnly);
      setTodaysBirthdays(todaysFormatted);
    } catch (error) {
      console.error("Failed to load birthdays:", error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadBirthdays();
  }, [user?.id, loadBirthdays]);

  return {
    upcomingBirthdays,
    todaysBirthdays,
    loading,
    refresh: loadBirthdays,
  };
}
