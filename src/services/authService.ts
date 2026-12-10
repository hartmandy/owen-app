import { FirebaseAuthTypes, getAuth } from "@react-native-firebase/auth";
import { usePetStore } from "../store/usePetStore";
import { useReminderStore } from "../store/useReminderStore";
import { useUserStore } from "../store/useUserStore";
import { User } from "../types";
import { userDao } from "./dao/userDao";
import { dataService } from "./dataService";
import { languagePreferenceService } from "./languagePreferenceService";
import { revenueCatService } from "./revenueCatService";

export class AuthService {
  static async syncUserWithDatabase(
    firebaseUser: FirebaseAuthTypes.User,
    isSignUp: boolean = false,
    overrideName?: string | null
  ): Promise<User> {
    try {
      // First check if user exists by ID (Firebase UID)
      let localUser = await userDao.getUser(firebaseUser.uid);

      if (!localUser && firebaseUser.email) {
        // Check by email as fallback
        localUser = await userDao.getUserByEmail(firebaseUser.email);

        if (localUser) {
          // For sign up flow, if user already exists, this is an error condition
          if (isSignUp) {
            throw new Error("USER_ALREADY_EXISTS");
          }
          // User exists with different ID, update the ID to match Firebase UID
          await userDao.updateUserId(localUser.id, firebaseUser.uid);
          localUser.id = firebaseUser.uid;
        }
      }

      if (!localUser) {
        // Create new user in local database
        // Use override name (from Apple Sign-In), then Firebase display name, then email prefix
        const displayName =
          overrideName ||
          firebaseUser.displayName ||
          firebaseUser.email?.split("@")[0] ||
          "User";

        // Get current language preference from AsyncStorage to preserve user's choice
        const currentLanguagePreference =
          await languagePreferenceService.getCurrentUserLanguagePreference();

        localUser = await userDao.createUser({
          id: firebaseUser.uid,
          name: displayName,
          email: firebaseUser.email || "",
          appleUserId: undefined,
          languagePreference: currentLanguagePreference,
        });
      }

      // For existing users, prioritize AsyncStorage (most recent choice) over database
      const asyncStorageLanguage =
        await languagePreferenceService.getCurrentUserLanguagePreference();
      if (
        asyncStorageLanguage &&
        asyncStorageLanguage !== localUser.languagePreference
      ) {
        // Update database with the AsyncStorage preference (user's most recent choice)
        await dataService.updateUser(localUser.id, {
          languagePreference: asyncStorageLanguage,
        });
        localUser.languagePreference = asyncStorageLanguage;
      }

      // Apply the final language preference
      await languagePreferenceService.syncLanguagePreferenceFromUser(
        localUser.languagePreference
      );

      // Set up data service for cloud sync
      dataService.setCurrentUser(localUser.id);

      // Ensure Firestore user exists before syncing legacy flags
      try {
        const firestoreUser = await dataService.getUser(localUser.id);
        if (!firestoreUser) {
          await dataService.createUser(localUser);
        }
      } catch (error) {
        console.warn(
          "Firestore check/create failed, continuing with local data:",
          error
        );
      }

      // Sync grandfathered access between SQLite and Firestore
      localUser = await dataService.syncLegacyAccess(localUser);

      // Update user in store
      useUserStore.getState().setUser(localUser);

      // File storage is now handled by Firebase Storage

      // Initialize RevenueCat for this user
      try {
        await revenueCatService.configure(localUser.id);
        console.log('✅ RevenueCat configured for user');
      } catch (error) {
        console.error('Failed to configure RevenueCat, continuing anyway:', error);
      }

      return localUser;
    } catch (error) {
      console.error("Error syncing user with database:", error);
      // If there's an error, try to get the user by email as a fallback
      if (firebaseUser.email) {
        const existingUser = await userDao.getUserByEmail(firebaseUser.email);
        if (existingUser) {
          // For existing users, prioritize AsyncStorage (most recent choice) over database
          const asyncStorageLanguage =
            await languagePreferenceService.getCurrentUserLanguagePreference();
          if (
            asyncStorageLanguage &&
            asyncStorageLanguage !== existingUser.languagePreference
          ) {
            existingUser.languagePreference = asyncStorageLanguage;
          }

          // Apply the final language preference
          await languagePreferenceService.syncLanguagePreferenceFromUser(
            existingUser.languagePreference
          );
          useUserStore.getState().setUser(existingUser);

          // File storage is now handled by Firebase Storage

          return existingUser;
        }
      }
      throw error;
    }
  }

  static async signOut(): Promise<void> {
    // Log out of RevenueCat before Firebase so subscription sync still has auth if needed
    try {
      await revenueCatService.logOut();
    } catch (error) {
      console.error('Failed to log out of RevenueCat:', error);
    }

    const auth = getAuth();
    await auth.signOut();

    // Clean up data service
    dataService.cleanup();
    dataService.setCurrentUser(null);

    // Clear all user-specific data
    useUserStore.getState().clearUser();
    useReminderStore.getState().clearReminders();
    usePetStore.getState().clearPets();

    // File storage cleanup handled by Firebase
  }
}

export const authService = AuthService;
