import { Pet, Reminder } from "../types";
import { dataService } from "./dataService";
import { reminderService } from "./reminderService";

export class BirthdayReminderService {
  private static instance: BirthdayReminderService;

  private constructor() {}

  static getInstance(): BirthdayReminderService {
    if (!BirthdayReminderService.instance) {
      BirthdayReminderService.instance = new BirthdayReminderService();
    }
    return BirthdayReminderService.instance;
  }

  /**
   * Create a birthday reminder for a pet using the reminder system
   */
  async createBirthdayReminder(pet: Pet, userId?: string): Promise<void> {
    if (!pet.dateOfBirth) {
      return;
    }

    try {
      // Use provided userId or get from pet
      const userIdToUse = userId || pet.userId;
      if (!userIdToUse) {
        console.error("No user ID available for birthday reminder");
        return;
      }

      // Check if a birthday reminder already exists for this pet
      const allReminders = await dataService.getRemindersByUserId(userIdToUse);
      const existingBirthdayReminder = allReminders.find(
        (r: Reminder) =>
          r.petId === pet.id &&
          r.title === `${pet.name}'s Birthday` &&
          !r.isCompleted
      );

      if (existingBirthdayReminder) {
        return;
      }

      const birthDate = new Date(pet.dateOfBirth);
      const now = new Date();
      const currentYear = now.getFullYear();

      // Calculate next birthday
      const nextBirthday = new Date(
        currentYear,
        birthDate.getMonth(),
        birthDate.getDate()
      );

      // Compare dates without time to properly handle today's birthdays
      const todayDateOnly = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      );
      const nextBirthdayDateOnly = new Date(
        nextBirthday.getFullYear(),
        nextBirthday.getMonth(),
        nextBirthday.getDate()
      );

      // If birthday has already passed this year (not including today), use next year
      if (nextBirthdayDateOnly < todayDateOnly) {
        nextBirthday.setFullYear(currentYear + 1);
      }

      // Set reminder time to 9 AM on the birthday
      const reminderTime = new Date(nextBirthday);
      reminderTime.setHours(9, 0, 0, 0);

      // Create the birthday reminder
      const birthdayReminder: Omit<Reminder, "id" | "createdAt" | "updatedAt"> =
        {
          petId: pet.id,
          petIds: [pet.id],
          type: "other", // Using 'other' type for birthdays
          title: `${pet.name}'s Birthday`,
          description: `Time to celebrate ${pet.name}'s special day! 🎂🐾`,
          dueDate: nextBirthday,
          reminderTime: reminderTime,
          isCompleted: false,
          isRecurring: true,
          recurringInterval: "yearly",
          notificationId: `birthday_${pet.id}_recurring`,
        };

      await reminderService.createReminder(birthdayReminder);
    } catch (error) {
      console.error(
        `Failed to create birthday reminder for ${pet.name}:`,
        error
      );
    }
  }

  /**
   * Update birthday reminder when pet information changes
   */
  async updateBirthdayReminder(pet: Pet, userId?: string): Promise<void> {
    if (!pet.dateOfBirth) {
      // If birth date was removed, delete any existing birthday reminders
      await this.deleteBirthdayReminders(pet.id, userId || pet.userId);
      return;
    }

    try {
      // Delete existing birthday reminders
      await this.deleteBirthdayReminders(pet.id, userId || pet.userId);

      // Create new birthday reminder
      await this.createBirthdayReminder(pet, userId);
    } catch (error) {
      console.error(
        `Failed to update birthday reminder for ${pet.name}:`,
        error
      );
    }
  }

  /**
   * Delete birthday reminders for a pet
   */
  async deleteBirthdayReminders(petId: string, userId?: string): Promise<void> {
    try {
      if (!userId) {
        console.error("No user ID provided for deleting birthday reminders");
        return;
      }

      const allReminders = await dataService.getRemindersByUserId(userId);
      const birthdayReminders = allReminders.filter(
        (r: Reminder) =>
          r.petId === petId &&
          r.title.includes("Birthday") &&
          r.recurringInterval === "yearly"
      );

      for (const reminder of birthdayReminders) {
        await reminderService.deleteReminder(reminder.id);
      }

      if (birthdayReminders.length > 0) {
      }
    } catch (error) {
      console.error(
        `Failed to delete birthday reminders for pet ${petId}:`,
        error
      );
    }
  }

  /**
   * Schedule birthday reminders for all pets of a user
   * (Called during app initialization)
   */
  async scheduleAllBirthdayReminders(userId: string): Promise<void> {
    try {
      const pets = await dataService.getPetsByUserId(userId);

      for (const pet of pets) {
        if (pet.dateOfBirth) {
          // Check if birthday reminder exists, create if not
          const allReminders = await dataService.getRemindersByUserId(userId);
          const hasBirthdayReminder = allReminders.some(
            (r: Reminder) =>
              r.petId === pet.id &&
              r.title === `${pet.name}'s Birthday` &&
              r.recurringInterval === "yearly"
          );

          if (!hasBirthdayReminder) {
            await this.createBirthdayReminder(pet);
          }
        }
      }
    } catch (error) {
      console.error(
        "Failed to schedule birthday reminders for all pets:",
        error
      );
    }
  }

  /**
   * Get upcoming birthdays for display in UI
   */
  async getUpcomingBirthdays(
    userId: string,
    daysAhead: number = 30
  ): Promise<
    {
      pet: Pet;
      birthdayDate: Date;
      age: number;
      daysUntil: number;
    }[]
  > {
    try {
      const pets = await dataService.getPetsByUserId(userId);
      const now = new Date();
      const upcomingBirthdays = [];

      for (const pet of pets) {
        if (!pet.dateOfBirth) continue;

        const birthDate = new Date(pet.dateOfBirth);
        const currentYear = now.getFullYear();

        // Calculate next birthday
        const nextBirthday = new Date(
          currentYear,
          birthDate.getMonth(),
          birthDate.getDate()
        );

        // Compare dates without time to properly handle today's birthdays
        const todayDateOnly = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate()
        );
        const nextBirthdayDateOnly = new Date(
          nextBirthday.getFullYear(),
          nextBirthday.getMonth(),
          nextBirthday.getDate()
        );

        // If birthday has passed this year (not including today), use next year
        if (nextBirthdayDateOnly < todayDateOnly) {
          nextBirthday.setFullYear(currentYear + 1);
          nextBirthdayDateOnly.setFullYear(currentYear + 1);
        }

        // Calculate days until birthday using date-only comparison to avoid time issues
        const daysUntil = Math.ceil(
          (nextBirthdayDateOnly.getTime() - todayDateOnly.getTime()) /
            (1000 * 60 * 60 * 24)
        );

        if (daysUntil <= daysAhead) {
          const age = nextBirthday.getFullYear() - birthDate.getFullYear();

          upcomingBirthdays.push({
            pet,
            birthdayDate: nextBirthday,
            age,
            daysUntil,
          });
        }
      }

      // Sort by days until birthday
      return upcomingBirthdays.sort((a, b) => a.daysUntil - b.daysUntil);
    } catch (error) {
      console.error("Failed to get upcoming birthdays:", error);
      return [];
    }
  }

  /**
   * Check if today is any pet's birthday
   */
  async getTodaysBirthdays(userId: string): Promise<
    {
      pet: Pet;
      age: number;
    }[]
  > {
    try {
      const pets = await dataService.getPetsByUserId(userId);
      const today = new Date();
      const todaysBirthdays = [];

      for (const pet of pets) {
        if (!pet.dateOfBirth) continue;

        const birthDate = new Date(pet.dateOfBirth);

        // Check if today matches birth month and day
        if (
          birthDate.getMonth() === today.getMonth() &&
          birthDate.getDate() === today.getDate()
        ) {
          const age = today.getFullYear() - birthDate.getFullYear();

          todaysBirthdays.push({
            pet,
            age,
          });
        }
      }

      return todaysBirthdays;
    } catch (error) {
      console.error("Failed to get today's birthdays:", error);
      return [];
    }
  }
}

export const birthdayReminderService = BirthdayReminderService.getInstance();
