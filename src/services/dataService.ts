/**
 * DataService - Unified interface for data operations
 * This service abstracts the data layer, allowing us to switch between SQLite and Firestore
 * During migration, it can use both and sync data between them
 */

import { usePetStore } from "../store/usePetStore";
import { useReminderStore } from "../store/useReminderStore";
import { useUserStore } from "../store/useUserStore";
import { Pet, Reminder, User, UserSubscription, VetRecord } from "../types";
import { generateId } from "../utils/idUtils";
import { petDao } from "./dao/petDao";
import { reminderDao } from "./dao/reminderDao";
import { userDao } from "./dao/userDao";
import { vetRecordDao } from "./dao/vetRecordDao";
import { firestoreService } from "./firestore/firestoreService";
import { storageService } from "./firestore/storageService";
import ReviewService from "./ReviewService";
import { SubscriptionStatus } from "./subscriptionService";

export type DataSource = "sqlite" | "firestore" | "hybrid";

export class DataService {
  private static instance: DataService;
  private dataSource: DataSource = "firestore"; // Default to Firestore for cloud sync
  private currentUserId: string | null = null;
  private unsubscribers: (() => void)[] = [];

  private constructor() {}

  static getInstance(): DataService {
    if (!DataService.instance) {
      DataService.instance = new DataService();
    }
    return DataService.instance;
  }

  setDataSource(source: DataSource) {
    this.dataSource = source;
  }

  /**
   * Gets the database owner user ID for data operations.
   * For shared accounts, this returns the primary account holder's ID.
   * For regular accounts, this returns the user's own ID.
   */
  private async getDatabaseOwnerId(userId: string): Promise<string> {
    const { subscriptionCodeService } = require("./subscriptionCodeService");

    try {
      // Check if user redeemed a code (secondary user)
      const owner = await subscriptionCodeService.getCodeOwner(userId);
      if (owner && owner.id !== userId) {
        return owner.id;
      }
    } catch (error) {
      console.error("Error getting code owner:", error);
    }

    // User is primary account holder or not in a shared arrangement
    return userId;
  }

  setCurrentUser(userId: string | null) {
    // Clean up previous listeners
    this.unsubscribers.forEach((unsub) => unsub());
    this.unsubscribers = [];

    this.currentUserId = userId;

    if (userId && this.dataSource !== "sqlite") {
      // Set up real-time listeners for Firestore
      this.setupRealtimeListeners(userId);
    }
  }

  // Helper function to categorize reminders
  private categorizeReminders(reminders: Reminder[]): {
    upcoming: Reminder[];
    overdue: Reminder[];
    completed: Reminder[];
  } {
    const now = new Date();

    const upcoming: Reminder[] = [];
    const overdue: Reminder[] = [];
    const completed: Reminder[] = [];

    reminders.forEach((reminder) => {
      if (reminder.isCompleted) {
        completed.push(reminder);
      } else if (reminder.dueDate < now) {
        overdue.push(reminder);
      } else {
        upcoming.push(reminder);
      }
    });

    return { upcoming, overdue, completed };
  }

  // Update store with categorized reminders
  private updateReminderStore(reminders: Reminder[]): void {
    const categorized = this.categorizeReminders(reminders);
    const store = useReminderStore.getState();

    store.setReminders(reminders);
    store.setUpcomingReminders(categorized.upcoming);
    store.setOverdueReminders(categorized.overdue);
    store.setCompletedReminders(categorized.completed);
  }

  private async setupRealtimeListeners(userId: string) {
    // Listen to user changes
    const unsubUser = firestoreService.onUserChange(userId, (user) => {
      if (user) {
        useUserStore.getState().setUser(user);
      }
    });
    this.unsubscribers.push(unsubUser);

    // For shared accounts, listen to the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(userId);

    // Listen to pets changes (from database owner's collection for shared accounts)
    const unsubPets = firestoreService.onPetsChange(dbOwnerId, (pets) => {
      usePetStore.getState().setPets(pets);
    });
    this.unsubscribers.push(unsubPets);

    // Listen to reminders changes (from database owner's collection for shared accounts)
    const unsubReminders = firestoreService.onRemindersChange(
      dbOwnerId,
      (reminders) => {
        // Categorize reminders and update store
        this.updateReminderStore(reminders);
      }
    );
    this.unsubscribers.push(unsubReminders);
  }

  // ========== User Operations ==========

  async createUser(user: Omit<User, "createdAt" | "updatedAt">): Promise<User> {
    switch (this.dataSource) {
      case "sqlite":
        return await userDao.createUser(user);

      case "firestore":
        await firestoreService.createUser(user);
        const createdUser = await firestoreService.getUser(user.id);
        if (!createdUser) throw new Error("Failed to create user");
        return createdUser;

      case "hybrid":
        // Create in both systems
        const sqliteUser = await userDao.createUser(user);
        await firestoreService.createUser(user);
        return sqliteUser;
    }
  }

  async getUser(userId: string): Promise<User | null> {
    switch (this.dataSource) {
      case "sqlite":
        return await userDao.getUser(userId);

      case "firestore":
        return await firestoreService.getUser(userId);

      case "hybrid":
        // Try Firestore first, fall back to SQLite
        const firestoreUser = await firestoreService.getUser(userId);
        if (firestoreUser) return firestoreUser;
        return await userDao.getUser(userId);
    }
  }

  /**
   * Keeps legacyAccess in sync between local SQLite and Firestore.
   * SQLite is used by hasAccess(); Firestore survives reinstalls.
   */
  async syncLegacyAccess(user: User): Promise<User> {
    try {
      const firestoreUser = await firestoreService.getUser(user.id);
      let mergedUser = { ...user };

      if (user.legacyAccess) {
        if (firestoreUser && !firestoreUser.legacyAccess) {
          await firestoreService.updateUser(user.id, {
            legacyAccess: true,
            legacyAccessGrantedAt: user.legacyAccessGrantedAt,
          });
        }
      } else if (firestoreUser?.legacyAccess) {
        mergedUser = {
          ...mergedUser,
          legacyAccess: true,
          legacyAccessGrantedAt: firestoreUser.legacyAccessGrantedAt,
        };
        await userDao.updateUser(user.id, {
          legacyAccess: true,
          legacyAccessGrantedAt: firestoreUser.legacyAccessGrantedAt,
        });
      }

      return mergedUser;
    } catch (error) {
      console.error("Failed to sync legacy access:", error);
      return user;
    }
  }

  async updateUser(
    userId: string,
    updates: Partial<Omit<User, "id" | "createdAt" | "updatedAt">>
  ): Promise<void> {
    switch (this.dataSource) {
      case "sqlite":
        await userDao.updateUser(userId, updates);
        break;

      case "firestore":
        await firestoreService.updateUser(userId, updates);
        break;

      case "hybrid":
        // Update both systems
        await userDao.updateUser(userId, updates);
        await firestoreService.updateUser(userId, updates);
        break;
    }
  }

  async updateUserSubscription(
    subscriptionStatus: SubscriptionStatus
  ): Promise<void> {
    if (!this.currentUserId) throw new Error("No user logged in");

    const subscription: UserSubscription = {
      tier: subscriptionStatus.tier,
      isActive: subscriptionStatus.isActive,
      expirationDate: subscriptionStatus.expirationDate,
      productId: subscriptionStatus.productId,
      originalTransactionId: subscriptionStatus.originalTransactionId,
      purchaseDate: new Date(),
      autoRenew: true,
    };

    await this.updateUser(this.currentUserId, { subscription });
  }

  async getCurrentSubscription(
    userId: string
  ): Promise<SubscriptionStatus | null> {
    try {
      const user = await this.getUser(userId);

      if (!user?.subscription) {
        return null;
      }

      return user.subscription;
    } catch (error) {
      console.error(
        "Failed to get current subscription from dataService:",
        error
      );
      return null;
    }
  }

  // ========== Pet Operations ==========

  async createPet(
    pet: Omit<Pet, "id" | "createdAt" | "updatedAt">
  ): Promise<Pet> {
    if (!pet.userId) throw new Error("User ID is required");

    // For shared accounts, use the database owner's ID
    const dbOwnerId = await this.getDatabaseOwnerId(pet.userId);

    // Generate a UUID for the pet
    const petId = generateId();
    const petWithId = { ...pet, id: petId };

    switch (this.dataSource) {
      case "sqlite":
        await petDao.createPet(petWithId);
        const createdSqlitePet = await petDao.getPet(petId);
        if (!createdSqlitePet)
          throw new Error("Failed to create pet in SQLite");
        return createdSqlitePet;

      case "firestore":
        // Create in the database owner's collection (shared database)
        const firestorePetId = await firestoreService.createPet(dbOwnerId, pet);
        const createdPet = await firestoreService.getPet(
          dbOwnerId,
          firestorePetId
        );
        if (!createdPet) throw new Error("Failed to create pet");
        return createdPet;

      case "hybrid":
        // Create in SQLite first
        await petDao.createPet(petWithId);
        const sqlitePet = await petDao.getPet(petId);
        if (!sqlitePet) throw new Error("Failed to create pet in SQLite");

        // Create in Firestore using database owner's collection
        await firestoreService.createPet(dbOwnerId, pet);
        return sqlitePet;
    }
  }

  async getPet(petId: string): Promise<Pet | null> {
    if (!this.currentUserId) throw new Error("No user logged in");

    // For shared accounts, get pet from the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(this.currentUserId);

    switch (this.dataSource) {
      case "sqlite":
        return await petDao.getPet(petId);

      case "firestore":
        return await firestoreService.getPet(dbOwnerId, petId);

      case "hybrid":
        // Try Firestore first, fall back to SQLite
        const firestorePet = await firestoreService.getPet(dbOwnerId, petId);
        if (firestorePet) return firestorePet;
        return await petDao.getPet(petId);
    }
  }

  async getPetsByUserId(userId: string): Promise<Pet[]> {
    // For shared accounts, get pets from the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(userId);

    switch (this.dataSource) {
      case "sqlite":
        return await petDao.getPetsByUserId(userId);

      case "firestore":
        // Always read from the database owner's collection (shared database)
        return await firestoreService.getPetsByUserId(dbOwnerId);

      case "hybrid":
        // Get from both and merge (prefer Firestore data)
        const firestorePets = await firestoreService.getPetsByUserId(dbOwnerId);
        if (firestorePets.length > 0) return firestorePets;
        return await petDao.getPetsByUserId(userId);
    }
  }

  async updatePet(
    petId: string,
    updates: Partial<Omit<Pet, "id" | "userId" | "createdAt" | "updatedAt">>
  ): Promise<void> {
    if (!this.currentUserId) throw new Error("No user logged in");

    // For shared accounts, update in the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(this.currentUserId);

    switch (this.dataSource) {
      case "sqlite":
        await petDao.updatePet(petId, updates);
        break;

      case "firestore":
        // Update in the database owner's collection (shared database)
        await firestoreService.updatePet(dbOwnerId, petId, updates);
        break;

      case "hybrid":
        // Update both systems
        await petDao.updatePet(petId, updates);
        await firestoreService.updatePet(dbOwnerId, petId, updates);
        break;
    }
  }

  async deletePet(petId: string): Promise<void> {
    if (!this.currentUserId) throw new Error("No user logged in");

    // For shared accounts, delete from the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(this.currentUserId);

    switch (this.dataSource) {
      case "sqlite":
        await petDao.deletePet(petId);
        break;

      case "firestore":
        // Delete from the database owner's collection (shared database)
        await firestoreService.deletePet(dbOwnerId, petId);
        break;

      case "hybrid":
        // Delete from both systems
        await petDao.deletePet(petId);
        await firestoreService.deletePet(dbOwnerId, petId);
        break;
    }
  }

  // ========== Reminder Operations ==========

  async createReminder(
    reminder: Omit<Reminder, "id" | "createdAt" | "updatedAt">
  ): Promise<Reminder> {
    if (!this.currentUserId) throw new Error("No user logged in");

    // For shared accounts, create in the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(this.currentUserId);

    // Generate a UUID for the reminder
    const reminderId = generateId();
    const reminderWithId = { ...reminder, id: reminderId };

    switch (this.dataSource) {
      case "sqlite":
        await reminderDao.createReminder(reminderWithId);
        const createdSqliteReminder = await reminderDao.getReminder(reminderId);
        if (!createdSqliteReminder)
          throw new Error("Failed to create reminder in SQLite");
        return createdSqliteReminder;

      case "firestore":
        const firestoreReminderId = await firestoreService.createReminder(
          dbOwnerId,
          reminderWithId
        );
        const createdReminder = await firestoreService.getReminder(
          dbOwnerId,
          firestoreReminderId
        );
        if (!createdReminder) throw new Error("Failed to create reminder");
        return createdReminder;

      case "hybrid":
        // Create in SQLite first
        await reminderDao.createReminder(reminderWithId);
        const sqliteReminder = await reminderDao.getReminder(reminderId);
        if (!sqliteReminder)
          throw new Error("Failed to create reminder in SQLite");

        // Create in Firestore using database owner's collection
        await firestoreService.createReminder(
          dbOwnerId,
          reminderWithId
        );
        return sqliteReminder;
    }
  }

  async getReminder(reminderId: string): Promise<Reminder | null> {
    if (!this.currentUserId) throw new Error("No user logged in");

    // For shared accounts, get reminder from the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(this.currentUserId);

    switch (this.dataSource) {
      case "sqlite":
        return await reminderDao.getReminder(reminderId);

      case "firestore":
        return await firestoreService.getReminder(dbOwnerId, reminderId);

      case "hybrid":
        // Try Firestore first, fall back to SQLite
        const firestoreReminder = await firestoreService.getReminder(
          dbOwnerId,
          reminderId
        );
        if (firestoreReminder) return firestoreReminder;
        return await reminderDao.getReminder(reminderId);
    }
  }

  async getRemindersByUserId(userId: string): Promise<Reminder[]> {
    // For shared accounts, get reminders from the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(userId);

    switch (this.dataSource) {
      case "sqlite":
        // For SQLite, we need to get all pets first, then get reminders for each pet
        const pets = await petDao.getPetsByUserId(userId);
        const allReminders: Reminder[] = [];
        for (const pet of pets) {
          const petReminders = await reminderDao.getRemindersByPetId(pet.id);
          allReminders.push(...petReminders);
        }
        return allReminders;

      case "firestore":
        return await firestoreService.getRemindersByUserId(dbOwnerId);

      case "hybrid":
        // Get from both and merge (prefer Firestore data)
        const firestoreReminders = await firestoreService.getRemindersByUserId(
          dbOwnerId
        );
        if (firestoreReminders.length > 0) return firestoreReminders;

        // Fall back to SQLite
        const sqlitePets = await petDao.getPetsByUserId(userId);
        const sqliteAllReminders: Reminder[] = [];
        for (const pet of sqlitePets) {
          const petReminders = await reminderDao.getRemindersByPetId(pet.id);
          sqliteAllReminders.push(...petReminders);
        }
        return sqliteAllReminders;
    }
  }

  async updateReminder(
    reminderId: string,
    updates: Partial<Omit<Reminder, "id" | "createdAt" | "updatedAt">>
  ): Promise<void> {
    if (!this.currentUserId) throw new Error("No user logged in");

    // For shared accounts, update in the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(this.currentUserId);

    switch (this.dataSource) {
      case "sqlite":
        await reminderDao.updateReminder(reminderId, updates);
        break;

      case "firestore":
        await firestoreService.updateReminder(
          dbOwnerId,
          reminderId,
          updates
        );
        break;

      case "hybrid":
        // Update both systems
        await reminderDao.updateReminder(reminderId, updates);
        await firestoreService.updateReminder(
          dbOwnerId,
          reminderId,
          updates
        );
        break;
    }
  }

  async deleteReminder(reminderId: string): Promise<void> {
    if (!this.currentUserId) throw new Error("No user logged in");

    // For shared accounts, delete from the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(this.currentUserId);

    switch (this.dataSource) {
      case "sqlite":
        await reminderDao.deleteReminder(reminderId);
        break;

      case "firestore":
        await firestoreService.deleteReminder(dbOwnerId, reminderId);
        break;

      case "hybrid":
        // Delete from both systems
        await reminderDao.deleteReminder(reminderId);
        await firestoreService.deleteReminder(dbOwnerId, reminderId);
        break;
    }
  }

  // ========== Vet Record Operations ==========

  async createVetRecord(
    record: Omit<VetRecord, "id" | "createdAt" | "updatedAt">
  ): Promise<VetRecord> {
    if (!this.currentUserId) throw new Error("No user logged in");

    // For shared accounts, create in the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(this.currentUserId);

    // Generate a UUID for the vet record
    const recordId = generateId();
    const recordWithId = { ...record, id: recordId };

    switch (this.dataSource) {
      case "sqlite":
        await vetRecordDao.createVetRecord(recordWithId);
        const createdSqliteRecord = await vetRecordDao.getVetRecord(recordId);
        if (!createdSqliteRecord)
          throw new Error("Failed to create vet record in SQLite");

        // Track vet record creation for in-app review
        await ReviewService.incrementRecordCount();

        return createdSqliteRecord;

      case "firestore":
        const firestoreRecordId = await firestoreService.createVetRecord(
          dbOwnerId,
          recordWithId
        );
        const createdRecord = await firestoreService.getVetRecord(
          dbOwnerId,
          firestoreRecordId
        );
        if (!createdRecord) throw new Error("Failed to create vet record");

        // Track vet record creation for in-app review
        await ReviewService.incrementRecordCount();

        return createdRecord;

      case "hybrid":
        // Create in SQLite first
        await vetRecordDao.createVetRecord(recordWithId);
        const sqliteRecord = await vetRecordDao.getVetRecord(recordId);
        if (!sqliteRecord)
          throw new Error("Failed to create vet record in SQLite");

        // Create in Firestore using database owner's collection
        await firestoreService.createVetRecord(
          dbOwnerId,
          recordWithId
        );

        // Track vet record creation for in-app review
        await ReviewService.incrementRecordCount();

        return sqliteRecord;
    }
  }

  async getVetRecord(recordId: string): Promise<VetRecord | null> {
    if (!this.currentUserId) throw new Error("No user logged in");

    // For shared accounts, get record from the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(this.currentUserId);

    switch (this.dataSource) {
      case "sqlite":
        return await vetRecordDao.getVetRecord(recordId);

      case "firestore":
        return await firestoreService.getVetRecord(dbOwnerId, recordId);

      case "hybrid":
        // Try Firestore first, fall back to SQLite
        const firestoreRecord = await firestoreService.getVetRecord(
          dbOwnerId,
          recordId
        );
        if (firestoreRecord) return firestoreRecord;
        return await vetRecordDao.getVetRecord(recordId);
    }
  }

  async getVetRecordsByPetId(petId: string): Promise<VetRecord[]> {
    if (!this.currentUserId) throw new Error("No user logged in");

    // For shared accounts, get records from the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(this.currentUserId);

    switch (this.dataSource) {
      case "sqlite":
        return await vetRecordDao.getVetRecordsByPetId(petId);

      case "firestore":
        return await firestoreService.getVetRecordsByPetId(dbOwnerId, petId);

      case "hybrid":
        // Get from both and merge (prefer Firestore data)
        const firestoreRecords = await firestoreService.getVetRecordsByPetId(
          dbOwnerId,
          petId
        );
        if (firestoreRecords.length > 0) return firestoreRecords;
        return await vetRecordDao.getVetRecordsByPetId(petId);
    }
  }

  async updateVetRecord(
    recordId: string,
    updates: Partial<
      Omit<VetRecord, "id" | "petId" | "createdAt" | "updatedAt">
    >
  ): Promise<void> {
    if (!this.currentUserId) throw new Error("No user logged in");

    // For shared accounts, update in the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(this.currentUserId);

    switch (this.dataSource) {
      case "sqlite":
        await vetRecordDao.updateVetRecord(recordId, updates);
        break;

      case "firestore":
        await firestoreService.updateVetRecord(
          dbOwnerId,
          recordId,
          updates
        );
        break;

      case "hybrid":
        // Update both systems
        await vetRecordDao.updateVetRecord(recordId, updates);
        await firestoreService.updateVetRecord(
          dbOwnerId,
          recordId,
          updates
        );
        break;
    }
  }

  async deleteVetRecord(recordId: string): Promise<void> {
    if (!this.currentUserId) throw new Error("No user logged in");

    // For shared accounts, delete from the database owner's collection
    const dbOwnerId = await this.getDatabaseOwnerId(this.currentUserId);

    switch (this.dataSource) {
      case "sqlite":
        await vetRecordDao.deleteVetRecord(recordId);
        break;

      case "firestore":
        await firestoreService.deleteVetRecord(dbOwnerId, recordId);
        break;

      case "hybrid":
        // Delete from both systems
        await vetRecordDao.deleteVetRecord(recordId);
        await firestoreService.deleteVetRecord(dbOwnerId, recordId);
        break;
    }
  }

  // ========== File Operations ==========

  async uploadFile(
    category: string,
    fileName: string,
    localUri: string
  ): Promise<{ url: string; path: string }> {
    if (!this.currentUserId) throw new Error("No user logged in");

    switch (this.dataSource) {
      case "sqlite":
        // For SQLite, files are stored locally
        // Return the local URI as is
        return { url: localUri, path: localUri };

      case "firestore":
      case "hybrid":
        // Upload to Firebase Storage
        const result = await storageService.uploadFile(
          this.currentUserId,
          category,
          fileName,
          localUri
        );
        return { url: result.url, path: result.path };
    }
  }

  async deleteFile(pathOrUrl: string): Promise<void> {
    if (!this.currentUserId) throw new Error("No user logged in");

    switch (this.dataSource) {
      case "sqlite":
        // For SQLite, files are stored locally
        // File deletion would be handled by file system
        break;

      case "firestore":
      case "hybrid":
        // Delete from Firebase Storage (handles both paths and URLs)
        await storageService.deleteFile(pathOrUrl);
        break;
    }
  }

  // ========== Account Deletion ==========

  async deleteUserAccount(userId: string): Promise<void> {
    try {
      switch (this.dataSource) {
        case "sqlite":
          // Delete all user data from SQLite
          // 1. Delete all reminders for user's pets
          const sqlitePets = await petDao.getPetsByUserId(userId);
          for (const pet of sqlitePets) {
            const reminders = await reminderDao.getRemindersByPetId(pet.id);
            for (const reminder of reminders) {
              await reminderDao.deleteReminder(reminder.id);
            }

            // Delete all vet records for this pet
            const records = await vetRecordDao.getVetRecordsByPetId(pet.id);
            for (const record of records) {
              await vetRecordDao.deleteVetRecord(record.id);
            }

            // Delete the pet
            await petDao.deletePet(pet.id);
          }

          // Delete the user
          await userDao.deleteUser(userId);
          break;

        case "firestore":
          // Delete all user data from Firestore
          await firestoreService.deleteUser(userId);
          break;

        case "hybrid":
          // Delete from both systems
          // First SQLite
          const hybridPets = await petDao.getPetsByUserId(userId);
          for (const pet of hybridPets) {
            const reminders = await reminderDao.getRemindersByPetId(pet.id);
            for (const reminder of reminders) {
              await reminderDao.deleteReminder(reminder.id);
            }

            const records = await vetRecordDao.getVetRecordsByPetId(pet.id);
            for (const record of records) {
              await vetRecordDao.deleteVetRecord(record.id);
            }

            await petDao.deletePet(pet.id);
          }
          await userDao.deleteUser(userId);

          // Then Firestore
          await firestoreService.deleteUser(userId);
          break;
      }

      // Clear all stores
      useUserStore.getState().clearUser();
      usePetStore.getState().clearPets();
      useReminderStore.getState().clearReminders();

      // Cleanup listeners
      this.cleanup();
    } catch (error) {
      console.error("DataService: Account deletion failed:", error);
      throw error;
    }
  }

  // ========== Migration Operations ==========

  async migrateUserDataToFirestore(userId: string): Promise<void> {
    try {
      // 1. Migrate user data
      const user = await userDao.getUser(userId);
      if (user) {
        await firestoreService.createUser(user);
      }

      // 2. Migrate pets
      const pets = await petDao.getPetsByUserId(userId);
      for (const pet of pets) {
        await firestoreService.createPet(userId, pet);
      }

      // 3. Migrate reminders
      const migrationReminders: Reminder[] = [];
      for (const pet of pets) {
        const petReminders = await reminderDao.getRemindersByPetId(pet.id);
        migrationReminders.push(...petReminders);
      }
      for (const reminder of migrationReminders) {
        await firestoreService.createReminder(userId, reminder);
      }

      // 4. Migrate vet records
      for (const pet of pets) {
        const records = await vetRecordDao.getVetRecordsByPetId(pet.id);
        for (const record of records) {
          await firestoreService.createVetRecord(userId, record);
        }
      }
    } catch (error) {
      console.error("Migration to Firestore failed:", error);
      throw error;
    }
  }

  cleanup() {
    // Clean up listeners
    this.unsubscribers.forEach((unsub) => unsub());
    this.unsubscribers = [];
  }
}

export const dataService = DataService.getInstance();
