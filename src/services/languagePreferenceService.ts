import AsyncStorage from "@react-native-async-storage/async-storage";
import I18n from "../i18n/i18n";
import { useUserStore } from "../store/useUserStore";
import { dataService } from "./dataService";

export class LanguagePreferenceService {
  private static readonly LANGUAGE_STORAGE_KEY = "user_language_preference";

  /**
   * Updates the current user's language preference in the database
   * and sets the I18n locale immediately
   */
  static async updateUserLanguagePreference(
    languageCode: string
  ): Promise<void> {
    const currentUser = useUserStore.getState().user;

    try {
      // Always store in AsyncStorage for immediate access
      await AsyncStorage.setItem(this.LANGUAGE_STORAGE_KEY, languageCode);

      // Update the I18n locale immediately
      I18n.locale = languageCode;

      // If user is logged in, also update the database
      if (currentUser) {
        await dataService.updateUser(currentUser.id, {
          languagePreference: languageCode,
        });

        // Update the user in the store with the new language preference
        const updatedUser = {
          ...currentUser,
          languagePreference: languageCode,
        };
        useUserStore.getState().setUser(updatedUser);
      }
    } catch (error) {
      console.error("Failed to update language preference:", error);
      throw error;
    }
  }

  /**
   * Gets the current user's language preference from AsyncStorage first, then user store
   * Falls back to 'en' if no preference is set
   */
  static async getCurrentUserLanguagePreference(): Promise<string> {
    try {
      // First try to get from AsyncStorage (immediate access)
      const storedLanguage = await AsyncStorage.getItem(
        this.LANGUAGE_STORAGE_KEY
      );
      if (storedLanguage) {
        return storedLanguage;
      }

      // Fallback to user store
      const currentUser = useUserStore.getState().user;
      return currentUser?.languagePreference || "en";
    } catch (error) {
      console.warn(
        "Failed to get user language preference, defaulting to English:",
        error
      );
      return "en";
    }
  }

  /**
   * Gets the current user's language preference synchronously from store only
   * Falls back to 'en' if no preference is set
   */
  static getCurrentUserLanguagePreferenceSync(): string {
    try {
      const currentUser = useUserStore.getState().user;
      return currentUser?.languagePreference || "en";
    } catch (error) {
      console.warn(
        "Failed to get user language preference, defaulting to English:",
        error
      );
      return "en";
    }
  }

  /**
   * Sets the I18n locale to the current user's preference
   * Used during app initialization
   */
  static async applyCurrentUserLanguagePreference(): Promise<void> {
    try {
      const languagePreference = await this.getCurrentUserLanguagePreference();
      I18n.locale = languagePreference;
    } catch (error) {
      console.warn(
        "Failed to apply language preference, using default:",
        error
      );
      I18n.locale = "en";
    }
  }

  /**
   * Initialize language preference at app startup (before user authentication)
   */
  static async initializeLanguagePreference(): Promise<void> {
    try {
      const storedLanguage = await AsyncStorage.getItem(
        this.LANGUAGE_STORAGE_KEY
      );
      if (storedLanguage) {
        I18n.locale = storedLanguage;
      } else {
        console.log("No stored language preference, using default: en");
      }
    } catch (error) {
      console.warn(
        "Failed to initialize language preference, using default:",
        error
      );
      I18n.locale = "en";
    }
  }

  /**
   * Sync language preference from user data to AsyncStorage after login
   */
  static async syncLanguagePreferenceFromUser(
    languagePreference?: string
  ): Promise<void> {
    if (languagePreference) {
      try {
        await AsyncStorage.setItem(
          this.LANGUAGE_STORAGE_KEY,
          languagePreference
        );
        I18n.locale = languagePreference;
      } catch (error) {
        console.warn("Failed to sync language preference from user:", error);
      }
    }
  }
}

export const languagePreferenceService = LanguagePreferenceService;
