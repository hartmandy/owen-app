import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NotificationPreferences {
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  badgeEnabled: boolean;
}

const NOTIFICATION_PREFS_KEY = 'notification_preferences';

const DEFAULT_PREFERENCES: NotificationPreferences = {
  notificationsEnabled: true,
  soundEnabled: true,
  badgeEnabled: true,
};

class NotificationPreferencesService {
  private preferences: NotificationPreferences = DEFAULT_PREFERENCES;

  async loadPreferences(): Promise<NotificationPreferences> {
    try {
      const stored = await AsyncStorage.getItem(NOTIFICATION_PREFS_KEY);
      if (stored) {
        this.preferences = { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) };
      }
      return this.preferences;
    } catch (error) {
      console.error('Failed to load notification preferences:', error);
      return DEFAULT_PREFERENCES;
    }
  }

  async savePreferences(preferences: Partial<NotificationPreferences>): Promise<void> {
    try {
      this.preferences = { ...this.preferences, ...preferences };
      await AsyncStorage.setItem(NOTIFICATION_PREFS_KEY, JSON.stringify(this.preferences));
    } catch (error) {
      console.error('Failed to save notification preferences:', error);
    }
  }

  getPreferences(): NotificationPreferences {
    return this.preferences;
  }

  async updateNotificationsEnabled(enabled: boolean): Promise<void> {
    await this.savePreferences({ notificationsEnabled: enabled });
  }

  async updateSoundEnabled(enabled: boolean): Promise<void> {
    await this.savePreferences({ soundEnabled: enabled });
  }

  async updateBadgeEnabled(enabled: boolean): Promise<void> {
    await this.savePreferences({ badgeEnabled: enabled });
  }

  isNotificationsEnabled(): boolean {
    return this.preferences.notificationsEnabled;
  }

  isSoundEnabled(): boolean {
    return this.preferences.soundEnabled;
  }

  isBadgeEnabled(): boolean {
    return this.preferences.badgeEnabled;
  }
}

export const notificationPreferencesService = new NotificationPreferencesService();