import { usePetStore } from "../store/usePetStore";
import { useReminderStore } from "../store/useReminderStore";
import { Reminder, ReminderHistory } from "../types";
import { generateId } from "../utils/idUtils";
import { reminderDao } from "./dao/reminderDao";
import { dataService } from "./dataService";
import { notificationService } from "./notifications";
import ReviewService from "./ReviewService";

export class ReminderService {
  private static instance: ReminderService;

  private constructor() {}

  static getInstance(): ReminderService {
    if (!ReminderService.instance) {
      ReminderService.instance = new ReminderService();
    }
    return ReminderService.instance;
  }

  generateId(): string {
    return generateId();
  }

  async createReminder(
    reminderData: Omit<Reminder, "id" | "createdAt" | "updatedAt">
  ): Promise<Reminder> {
    // Schedule notification if not completed
    let notificationId: string | undefined;
    if (!reminderData.isCompleted) {
      // Create temporary reminder for notification scheduling
      const tempReminder = {
        ...reminderData,
        id: "",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      notificationId =
        (await this.scheduleNotification(tempReminder)) || undefined;
    }

    const createData = {
      ...reminderData,
      notificationId: notificationId || undefined,
    };

    const reminder = await dataService.createReminder(createData);
    await ReviewService.incrementReminderCount();

    return reminder;
  }

  async updateReminder(id: string, updates: Partial<Reminder>): Promise<void> {
    const reminder = await dataService.getReminder(id);
    if (!reminder) throw new Error("Reminder not found");

    // Cancel existing notification if it exists
    if (reminder.notificationId) {
      await notificationService.cancelNotification(reminder.notificationId);
    }

    const updatedReminder = { ...reminder, ...updates, updatedAt: new Date() };

    // Schedule new notification if needed
    if (!updatedReminder.isCompleted) {
      const notificationId = await this.scheduleNotification(updatedReminder);
      updatedReminder.notificationId = notificationId || undefined;
    } else {
      updatedReminder.notificationId = undefined;
    }
    await dataService.updateReminder(id, updatedReminder);
  }

  async completeReminder(id: string, notes?: string): Promise<void> {
    const reminder = await dataService.getReminder(id);
    if (!reminder) throw new Error("Reminder not found");

    const now = new Date();

    if (reminder.notificationId) {
      await notificationService.cancelNotification(reminder.notificationId);
    }

    // Update reminder
    const updates = {
      isCompleted: true,
      completedAt: now,
      notificationId: undefined,
    };

    await dataService.updateReminder(id, updates);
    await this.addToHistory(id, "completed", now, notes);

    // Create next occurrence if recurring
    if (reminder.isRecurring) {
      await this.createNextRecurrence(reminder);
    }
  }

  async uncompleteReminder(id: string): Promise<void> {
    const reminder = await dataService.getReminder(id);
    if (!reminder) throw new Error("Reminder not found");

    // Reset completion status
    const updates = {
      isCompleted: false,
      completedAt: undefined,
    };

    // Only reschedule notification if the reminder is not already past due
    const now = new Date();
    if (reminder.dueDate > now || reminder.reminderTime) {
      const scheduleDate = reminder.reminderTime || reminder.dueDate;
      if (scheduleDate > now) {
        const notificationId = await this.scheduleNotification(reminder);
        (updates as any).notificationId = notificationId || undefined;
      }
    }

    await dataService.updateReminder(id, updates);
    await this.addToHistory(id, "uncompleted", new Date());
  }

  async deleteReminder(id: string): Promise<void> {
    const store = useReminderStore.getState();
    const allReminders = [
      ...store.upcomingReminders,
      ...store.overdueReminders,
      ...store.completedReminders,
    ];
    let reminder = allReminders.find((r) => r.id === id);

    if (!reminder) {
      // Fallback to database
      reminder = (await dataService.getReminder(id)) || undefined;
    }

    if (!reminder) {
      return;
    }

    if (reminder.notificationId) {
      try {
        await notificationService.cancelNotification(reminder.notificationId);
      } catch (error) {}
    }
    await dataService.deleteReminder(id);
    this.removeReminderFromStore(id);
  }

  private removeReminderFromStore(reminderId: string): void {
    const store = useReminderStore.getState();

    // Remove from upcoming reminders
    const updatedUpcoming = store.upcomingReminders.filter(
      (r) => r.id !== reminderId
    );
    store.setUpcomingReminders(updatedUpcoming);

    // Remove from overdue reminders
    const updatedOverdue = store.overdueReminders.filter(
      (r) => r.id !== reminderId
    );
    store.setOverdueReminders(updatedOverdue);

    // Remove from completed reminders
    const updatedCompleted = store.completedReminders.filter(
      (r) => r.id !== reminderId
    );
    store.setCompletedReminders(updatedCompleted);

    // Update the main reminders array
    const allReminders = [
      ...updatedUpcoming,
      ...updatedOverdue,
      ...updatedCompleted,
    ];
    store.setReminders(allReminders);
  }

  async getRemindersByPet(petId: string): Promise<Reminder[]> {
    const reminders = await reminderDao.getRemindersByPetId(petId);
    useReminderStore.getState().setReminders(reminders);
    return reminders;
  }

  async getUpcomingReminders(
    petId?: string,
    limit?: number
  ): Promise<Reminder[]> {
    const reminders = await reminderDao.getUpcomingReminders(petId, limit);
    useReminderStore.getState().setUpcomingReminders(reminders);
    return reminders;
  }

  async getOverdueReminders(petId?: string): Promise<Reminder[]> {
    const reminders = await reminderDao.getOverdueReminders(petId);
    useReminderStore.getState().setOverdueReminders(reminders);
    return reminders;
  }

  async getReminderHistory(reminderId: string): Promise<ReminderHistory[]> {
    const history = await reminderDao.getReminderHistory(reminderId);
    useReminderStore.getState().setReminderHistory(reminderId, history);
    return history;
  }

  private async scheduleNotification(
    reminder: Reminder,
    customDate?: Date
  ): Promise<string | null> {
    // Use the explicitly provided customDate, or the calculated reminderTime, or fall back to dueDate
    const scheduleDate =
      customDate || reminder.reminderTime || reminder.dueDate;
    // Get pet names from the store
    const pets = usePetStore.getState().pets;
    let petNames: string[] = [];

    // Check if this is a multi-pet reminder
    if (reminder.petIds && reminder.petIds.length > 0) {
      petNames = reminder.petIds
        .map((petId) => pets.find((p) => p.id === petId)?.name)
        .filter((name): name is string => name !== undefined);
    } else if (reminder.petId) {
      // Fallback to single petId for backwards compatibility
      const petName = pets.find((p) => p.id === reminder.petId)?.name;
      if (petName) petNames = [petName];
    }

    // Format pet names for display
    const petNamesString =
      petNames.length > 0
        ? petNames.length === 1
          ? petNames[0]
          : petNames.length === 2
          ? `${petNames[0]} and ${petNames[1]}`
          : `${petNames.slice(0, -1).join(", ")}, and ${
              petNames[petNames.length - 1]
            }`
        : "Your pets";

    const title = this.getNotificationTitle(reminder.type);
    const body = `${reminder.title} for ${petNamesString}`;

    const now = new Date();

    // Always require notifications to be in the future - never schedule immediate notifications
    if (scheduleDate <= now) {
      return null;
    }

    // Schedule the notification for the exact calculated time
    const notificationId = await notificationService.scheduleLocalNotification(
      title,
      body,
      { reminderId: reminder.id, type: reminder.type },
      scheduleDate
    );

    return notificationId;
  }

  private getNotificationTitle(type: Reminder["type"]): string {
    switch (type) {
      case "vet_appointment":
        return "Vet Appointment Reminder";
      case "medication":
        return "Medication Reminder";
      case "flea_tick":
        return "Flea & Tick Treatment";
      case "grooming":
        return "Grooming Appointment";
      case "vaccination":
        return "Vaccination Due";
      default:
        return "Pet Reminder";
    }
  }

  private async addToHistory(
    reminderId: string,
    action: ReminderHistory["action"],
    actionDate: Date,
    notes?: string
  ): Promise<void> {
    const history: Omit<ReminderHistory, "id"> = {
      reminderId,
      action,
      actionDate,
      notes,
    };

    await reminderDao.createReminderHistory(history);
    // Note: Real-time listeners will automatically update the store for reminder history
  }

  private async createNextRecurrence(reminder: Reminder): Promise<void> {
    if (!reminder.recurringInterval) return;

    const nextDate = this.calculateNextOccurrence(
      reminder.dueDate,
      reminder.recurringInterval,
      reminder.customIntervalDays
    );

    // Calculate next reminder time if it exists
    let nextReminderTime: Date | undefined = undefined;
    if (reminder.reminderTime) {
      nextReminderTime = this.calculateNextOccurrence(
        reminder.reminderTime,
        reminder.recurringInterval,
        reminder.customIntervalDays
      );
    }

    const nextReminder: Omit<Reminder, "id" | "createdAt" | "updatedAt"> = {
      ...reminder,
      dueDate: nextDate,
      reminderTime: nextReminderTime,
      isCompleted: false,
      completedAt: undefined,
      notificationId: undefined,
    };

    await this.createReminder(nextReminder);
  }

  private calculateNextOccurrence(
    currentDate: Date,
    interval: Reminder["recurringInterval"],
    customDays?: number
  ): Date {
    const nextDate = new Date(currentDate);

    switch (interval) {
      case "daily":
        nextDate.setDate(nextDate.getDate() + 1);
        break;
      case "weekly":
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case "monthly":
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case "yearly":
        nextDate.setFullYear(nextDate.getFullYear() + 1);
        break;
      case "custom":
        if (customDays) {
          nextDate.setDate(nextDate.getDate() + customDays);
        }
        break;
    }

    return nextDate;
  }

  async getCompletedReminders(petId?: string): Promise<void> {
    try {
      const completedReminders = await reminderDao.getCompletedReminders(petId);
      useReminderStore.getState().setCompletedReminders(completedReminders);
    } catch (error) {
      useReminderStore
        .getState()
        .setError("Failed to load completed reminders");
    }
  }

  async getRemindersByUserId(userId: string): Promise<void> {
    try {
      // Get all pets for this user
      const userPets = await dataService.getPetsByUserId(userId);
      const petIds = userPets.map((pet: any) => pet.id);

      if (petIds.length === 0) {
        // No pets, clear all reminders
        useReminderStore.getState().clearReminders();
        return;
      }

      // Load reminders for all user's pets
      const [upcomingReminders, overdueReminders, completedReminders] =
        await Promise.all([
          reminderDao.getRemindersByPetIds(petIds, "upcoming"),
          reminderDao.getRemindersByPetIds(petIds, "overdue"),
          reminderDao.getRemindersByPetIds(petIds, "completed"),
        ]);

      // Update store with user-specific reminders
      useReminderStore.getState().setUpcomingReminders(upcomingReminders);
      useReminderStore.getState().setOverdueReminders(overdueReminders);
      useReminderStore.getState().setCompletedReminders(completedReminders);
    } catch (error) {}
  }
}

export const reminderService = ReminderService.getInstance();
