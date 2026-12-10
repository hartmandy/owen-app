import { create } from 'zustand';
import { Reminder, ReminderHistory } from '../types';

interface ReminderState {
  reminders: Reminder[];
  upcomingReminders: Reminder[];
  overdueReminders: Reminder[];
  completedReminders: Reminder[];
  reminderHistory: Record<string, ReminderHistory[]>;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setReminders: (reminders: Reminder[]) => void;
  addReminder: (reminder: Reminder) => void;
  updateReminder: (id: string, reminder: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  setUpcomingReminders: (reminders: Reminder[]) => void;
  setOverdueReminders: (reminders: Reminder[]) => void;
  setCompletedReminders: (reminders: Reminder[]) => void;
  setReminderHistory: (reminderId: string, history: ReminderHistory[]) => void;
  addReminderHistory: (reminderId: string, history: ReminderHistory) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  clearReminders: () => void;
}

export const useReminderStore = create<ReminderState>((set, get) => ({
  reminders: [],
  upcomingReminders: [],
  overdueReminders: [],
  completedReminders: [],
  reminderHistory: {},
  isLoading: false,
  error: null,

  setReminders: (reminders) => set({ reminders }),
  
  addReminder: (reminder) =>
    set((state) => ({ reminders: [...state.reminders, reminder] })),
  
  updateReminder: (id, updatedReminder) =>
    set((state) => {
      // If marking as completed, remove from upcoming/overdue lists
      if (updatedReminder.isCompleted) {
        return {
          reminders: state.reminders.map((reminder) =>
            reminder.id === id ? { ...reminder, ...updatedReminder } : reminder
          ),
          upcomingReminders: state.upcomingReminders.filter((reminder) => reminder.id !== id),
          overdueReminders: state.overdueReminders.filter((reminder) => reminder.id !== id),
          completedReminders: state.completedReminders,
        };
      }
      
      // Otherwise, update normally
      return {
        reminders: state.reminders.map((reminder) =>
          reminder.id === id ? { ...reminder, ...updatedReminder } : reminder
        ),
        upcomingReminders: state.upcomingReminders.map((reminder) =>
          reminder.id === id ? { ...reminder, ...updatedReminder } : reminder
        ),
        overdueReminders: state.overdueReminders.map((reminder) =>
          reminder.id === id ? { ...reminder, ...updatedReminder } : reminder
        ),
        completedReminders: state.completedReminders,
      };
    }),
  
  deleteReminder: (id) =>
    set((state) => ({
      reminders: state.reminders.filter((reminder) => reminder.id !== id),
      upcomingReminders: state.upcomingReminders.filter((reminder) => reminder.id !== id),
      overdueReminders: state.overdueReminders.filter((reminder) => reminder.id !== id),
    })),
  
  setUpcomingReminders: (upcomingReminders) => set({ upcomingReminders }),
  
  setOverdueReminders: (overdueReminders) => set({ overdueReminders }),
  
  setCompletedReminders: (completedReminders) => set({ completedReminders }),
  
  setReminderHistory: (reminderId, history) =>
    set((state) => ({
      reminderHistory: { ...state.reminderHistory, [reminderId]: history },
    })),
  
  addReminderHistory: (reminderId, history) =>
    set((state) => ({
      reminderHistory: {
        ...state.reminderHistory,
        [reminderId]: [history, ...(state.reminderHistory[reminderId] || [])],
      },
    })),
  
  setLoading: (isLoading) => set({ isLoading }),
  
  setError: (error) => set({ error }),
  
  clearReminders: () =>
    set({
      reminders: [],
      upcomingReminders: [],
      overdueReminders: [],
      completedReminders: [],
      reminderHistory: {},
      error: null,
    }),
}));