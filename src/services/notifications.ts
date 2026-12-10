import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { notificationPreferencesService } from "./notificationPreferences";

Notifications.setNotificationHandler({
  handleNotification: async () => {
    const prefs = notificationPreferencesService.getPreferences();
    return {
      shouldShowBanner: prefs.notificationsEnabled,
      shouldShowList: prefs.notificationsEnabled,
      shouldPlaySound: prefs.soundEnabled,
      shouldSetBadge: prefs.badgeEnabled,
    };
  },
});

export class NotificationService {
  private static instance: NotificationService;
  private expoPushToken: string | null = null;

  private constructor() {}

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async init(): Promise<void> {
    if (Device.isDevice) {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        return;
      }

      try {
        const projectId =
          Constants?.expoConfig?.extra?.eas?.projectId ??
          Constants?.easConfig?.projectId;
        if (!projectId) {
          return;
        }

        const token = (await Notifications.getExpoPushTokenAsync({ projectId }))
          .data;
        this.expoPushToken = token;
      } catch (error) {
      }
    } else {
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
      });
    }
  }

  async registerForPushNotifications(): Promise<string | null> {
    await this.init();
    return this.expoPushToken;
  }

  async scheduleLocalNotification(
    title: string,
    body: string,
    data: any,
    date: Date
  ): Promise<string | null> {
    const prefs = notificationPreferencesService.getPreferences();

    if (!prefs.notificationsEnabled) {
      return null;
    }

    const now = new Date();
    const timeDiff = date.getTime() - now.getTime();

    const MIN_DELAY_MS = 60 * 1000;
    if (timeDiff < MIN_DELAY_MS) {
      return null;
    }

    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: prefs.soundEnabled,
        },
        trigger: {
          type: "date",
          date: date.getTime(),
        } as Notifications.DateTriggerInput,
      });

      return notificationId;
    } catch (error) {
      return null;
    }
  }

  async scheduleMedicationReminder(
    petName: string,
    medicationName: string,
    dosage: string,
    date: Date
  ): Promise<string | null> {
    return await this.scheduleLocalNotification(
      "Medication Reminder",
      `Time to give ${petName} their ${medicationName} (${dosage})`,
      { type: "medication", petName, medicationName },
      date
    );
  }

  async scheduleAppointmentReminder(
    petName: string,
    clinicName: string,
    appointmentDate: Date,
    reminderDate: Date
  ): Promise<string | null> {
    const appointmentTime = appointmentDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

    return await this.scheduleLocalNotification(
      "Vet Appointment Reminder",
      `${petName} has an appointment at ${clinicName} at ${appointmentTime}`,
      { type: "appointment", petName, clinicName },
      reminderDate
    );
  }

  async cancelNotification(notificationId: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }

  async getAllScheduledNotifications(): Promise<
    Notifications.NotificationRequest[]
  > {
    return await Notifications.getAllScheduledNotificationsAsync();
  }

  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  getExpoPushToken(): string | null {
    return this.expoPushToken;
  }

  addNotificationReceivedListener(
    callback: (notification: Notifications.Notification) => void
  ) {
    return Notifications.addNotificationReceivedListener(callback);
  }

  addNotificationResponseListener(
    callback: (response: Notifications.NotificationResponse) => void
  ) {
    return Notifications.addNotificationResponseReceivedListener(callback);
  }
}

export const notificationService = NotificationService.getInstance();
