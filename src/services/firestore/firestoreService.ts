import firestore, {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  FirebaseFirestoreTypes,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "@react-native-firebase/firestore";
import storage from "@react-native-firebase/storage";
import { Pet, Reminder, User, VetRecord } from "../../types";

/**
 * Firestore Collection Structure:
 *
 * users/{userId}
 *   - User document with basic info
 *
 * users/{userId}/pets/{petId}
 *   - Pet documents for each user
 *
 * users/{userId}/reminders/{reminderId}
 *   - Reminder documents for each user
 *
 * users/{userId}/vetAppointments/{appointmentId}
 *   - Vet appointment documents
 *
 * users/{userId}/vetRecords/{recordId}
 *   - Vet record documents
 *
 * users/{userId}/medications/{medicationId}
 *   - Medication documents
 */

// Utility function to remove undefined values from objects
function cleanUndefinedValues(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(cleanUndefinedValues);

  const cleaned: any = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleaned[key] = cleanUndefinedValues(value);
    }
  }
  return cleaned;
}

// Utility function to safely convert Firestore timestamps or dates to Date objects
function safeToDate(value: any): Date | undefined {
  if (!value) return undefined;

  // If it's an empty object or invalid value, return undefined
  if (
    typeof value === "object" &&
    value !== null &&
    !value.toDate &&
    !(value instanceof Date)
  ) {
    // Check if it's an empty object or object without date properties
    if (
      Object.keys(value).length === 0 ||
      (!value.toDate && !value.seconds && !value.nanoseconds)
    ) {
      return undefined;
    }
  }

  // If it's already a Date object, return it
  if (value instanceof Date) return value;

  // If it's a Firestore timestamp with toDate method, convert it
  if (value && typeof value.toDate === "function") {
    try {
      return value.toDate();
    } catch (error) {
      console.warn("Failed to convert timestamp to date:", error);
      return undefined;
    }
  }

  // If it's a string that can be parsed as a date
  if (typeof value === "string") {
    const parsed = new Date(value);
    return isNaN(parsed.getTime()) ? undefined : parsed;
  }

  // If it's a number (timestamp), convert it
  if (typeof value === "number") {
    return new Date(value);
  }

  // Don't log warnings for empty objects, just return undefined silently
  if (typeof value === "object" && Object.keys(value).length === 0) {
    return undefined;
  }

  console.warn("Unable to convert value to date:", value);
  return undefined;
}

export class FirestoreService {
  private static instance: FirestoreService;
  private db: FirebaseFirestoreTypes.Module;

  private constructor() {
    this.db = firestore();
    // Enable offline persistence
    try {
      // Note: settings() should be called before any other Firestore operations
      this.db.settings({
        persistence: true,
        // Use a large cache size instead of UNLIMITED to avoid deprecation warnings
        cacheSizeBytes: 100 * 1024 * 1024, // 100MB cache
      });
    } catch (error) {
      console.warn("Failed to configure Firestore settings:", error);
    }
  }

  // Retry utility with exponential backoff
  private async retryOperation<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;

        // Don't retry on non-transient errors
        if (
          !error ||
          (typeof error === "object" &&
            "code" in error &&
            ![
              "firestore/unavailable",
              "firestore/deadline-exceeded",
              "firestore/internal",
            ].includes((error as any).code))
        ) {
          throw error;
        }

        if (attempt === maxRetries) {
          break;
        }

        const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000;
        console.warn(
          `Firestore operation failed (attempt ${attempt + 1}/${
            maxRetries + 1
          }), retrying in ${Math.round(delay)}ms:`,
          error
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    throw lastError!;
  }

  static getInstance(): FirestoreService {
    if (!FirestoreService.instance) {
      FirestoreService.instance = new FirestoreService();
    }
    return FirestoreService.instance;
  }

  // ========== User Operations ==========

  async createUser(user: Omit<User, "createdAt" | "updatedAt">): Promise<void> {
    const timestamp = serverTimestamp();
    const cleanedUser = cleanUndefinedValues(user);
    await this.retryOperation(() =>
      setDoc(doc(this.db, "users", user.id), {
        ...cleanedUser,
        createdAt: timestamp,
        updatedAt: timestamp,
      })
    );
  }

  async getUser(userId: string): Promise<User | null> {
    const docSnapshot = await this.retryOperation(() =>
      getDoc(doc(this.db, "users", userId))
    );
    if (!docSnapshot || !docSnapshot.exists()) return null;

    const data = docSnapshot.data();
    return {
      id: docSnapshot.id,
      ...data,
      createdAt: safeToDate(data?.createdAt) || new Date(),
      updatedAt: safeToDate(data?.updatedAt) || new Date(),
    } as User;
  }

  async updateUser(
    userId: string,
    updates: Partial<Omit<User, "id" | "createdAt" | "updatedAt">>
  ): Promise<void> {
    const cleanedUpdates = cleanUndefinedValues(updates);
    await updateDoc(doc(this.db, "users", userId), {
      ...cleanedUpdates,
      updatedAt: serverTimestamp(),
    });
  }

  /**
   * Unlinks a user from a subscription code by removing the linkedSubscriptionCodeId field
   * This uses deleteField() to properly remove the field from Firestore
   */
  async unlinkUserFromCode(userId: string): Promise<void> {
    await updateDoc(doc(this.db, "users", userId), {
      linkedSubscriptionCodeId: deleteField(),
      updatedAt: serverTimestamp(),
    });
  }

  async deleteUser(userId: string): Promise<void> {
    // Delete user and all subcollections
    const batch = writeBatch(this.db);

    // Delete user document
    batch.delete(doc(this.db, "users", userId));

    // Note: Subcollections need to be deleted separately
    // This would be handled by Cloud Functions in production

    await batch.commit();
  }

  // ========== Pet Operations ==========

  async createPet(
    userId: string,
    pet: Omit<Pet, "id" | "createdAt" | "updatedAt">
  ): Promise<string> {
    const timestamp = serverTimestamp();
    const cleanedPet = cleanUndefinedValues(pet);
    const docRef = await this.retryOperation(() =>
      addDoc(collection(this.db, "users", userId, "pets"), {
        ...cleanedPet,
        dateOfBirth: pet.dateOfBirth
          ? Timestamp.fromDate(pet.dateOfBirth)
          : null,
        userId, // Ensure userId is set
        createdAt: timestamp,
        updatedAt: timestamp,
      })
    );
    return docRef.id;
  }

  async getPet(userId: string, petId: string): Promise<Pet | null> {
    const docSnapshot = await getDoc(
      doc(this.db, "users", userId, "pets", petId)
    );

    if (!docSnapshot || !docSnapshot.exists()) return null;

    const data = docSnapshot.data();
    return {
      id: docSnapshot.id,
      ...data,
      dateOfBirth: safeToDate(data?.dateOfBirth),
      createdAt: safeToDate(data?.createdAt) || new Date(),
      updatedAt: safeToDate(data?.updatedAt) || new Date(),
    } as Pet;
  }

  async getPetsByUserId(userId: string): Promise<Pet[]> {
    // This method now gets pets from the specified userId's collection
    // The dataService handles determining if this should be the owner's collection for shared accounts
    const snapshot = await this.retryOperation(() =>
      getDocs(
        query(
          collection(this.db, "users", userId, "pets"),
          orderBy("createdAt", "desc")
        )
      )
    );

    if (!snapshot || !snapshot.docs) {
      console.warn("Received null or invalid snapshot in getPetsByUserId");
      return [];
    }

    return snapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        id: docSnapshot.id,
        ...data,
        dateOfBirth: safeToDate(data?.dateOfBirth),
        createdAt: safeToDate(data?.createdAt) || new Date(),
        updatedAt: safeToDate(data?.updatedAt) || new Date(),
      } as Pet;
    });
  }

  async updatePet(
    userId: string,
    petId: string,
    updates: Partial<Omit<Pet, "id" | "userId" | "createdAt" | "updatedAt">>
  ): Promise<void> {
    const cleanedUpdates = cleanUndefinedValues(updates);

    // Convert empty strings to null for optional string fields
    const stringFields = [
      "customSpecies",
      "breed",
      "color",
      "markings",
      "microchipNumber",
      "emergencyContactName",
      "emergencyContactPhone",
      "emergencyContactRelation",
      "veterinarianName",
      "veterinarianPhone",
      "veterinarianAddress",
      "insuranceName",
      "insuranceNumber",
      "insurancePolicyNumber",
      "allergies",
      "medications",
      "specialNeeds",
      "notes",
    ];

    stringFields.forEach((field) => {
      if (cleanedUpdates[field] === "") {
        cleanedUpdates[field] = null;
      }
    });

    const updateData: any = {
      ...cleanedUpdates,
      updatedAt: serverTimestamp(),
    };

    // Convert dateOfBirth to Firestore Timestamp if provided
    if (updates.dateOfBirth !== undefined) {
      updateData.dateOfBirth = updates.dateOfBirth
        ? Timestamp.fromDate(updates.dateOfBirth)
        : null;
    }

    await updateDoc(doc(this.db, "users", userId, "pets", petId), updateData);
  }

  async deletePet(userId: string, petId: string): Promise<void> {
    // Import notification service at the top of the method to avoid circular dependencies
    const { notificationService } = await import("../notifications");

    // Delete pet and all related data
    const batch = writeBatch(this.db);

    // Delete pet document
    batch.delete(doc(this.db, "users", userId, "pets", petId));

    // Handle reminders that reference this pet
    // 1. Get reminders with single pet reference (petId field)
    const singlePetReminders = await getDocs(
      query(
        collection(this.db, "users", userId, "reminders"),
        where("petId", "==", petId)
      )
    );

    if (singlePetReminders && singlePetReminders.docs) {
      // Cancel notifications for single-pet reminders before deleting
      for (const docSnapshot of singlePetReminders.docs) {
        const reminderData = docSnapshot.data();
        if (reminderData.notificationId) {
          try {
            await notificationService.cancelNotification(
              reminderData.notificationId
            );
          } catch (error) {
            console.error(
              "Error canceling notification for reminder:",
              docSnapshot.id,
              error
            );
          }
        }
        batch.delete(docSnapshot.ref);
      }
    }

    // 2. Get reminders with multiple pets (petIds array field)
    const multiPetReminders = await getDocs(
      query(
        collection(this.db, "users", userId, "reminders"),
        where("petIds", "array-contains", petId)
      )
    );

    if (multiPetReminders && multiPetReminders.docs) {
      for (const docSnapshot of multiPetReminders.docs) {
        const reminderData = docSnapshot.data();
        const currentPetIds = reminderData.petIds || [];
        const updatedPetIds = currentPetIds.filter(
          (id: string) => id !== petId
        );

        if (updatedPetIds.length > 0) {
          // Still has other pets, update the reminder
          batch.update(docSnapshot.ref, {
            petIds: updatedPetIds,
            updatedAt: new Date(),
          });
        } else {
          // No pets left, cancel notification and delete the reminder
          if (reminderData.notificationId) {
            try {
              await notificationService.cancelNotification(
                reminderData.notificationId
              );
            } catch (error) {
              console.error(
                "Error canceling notification for multi-pet reminder:",
                docSnapshot.id,
                error
              );
            }
          }
          batch.delete(docSnapshot.ref);
        }
      }
    }

    // Delete related vet records
    const vetRecords = await getDocs(
      query(
        collection(this.db, "users", userId, "vetRecords"),
        where("petId", "==", petId)
      )
    );

    if (vetRecords && vetRecords.docs) {
      vetRecords.docs.forEach((docSnapshot) => batch.delete(docSnapshot.ref));
    }

    await batch.commit();
  }

  // ========== Reminder Operations ==========

  async createReminder(
    userId: string,
    reminder: Omit<Reminder, "createdAt" | "updatedAt">
  ): Promise<string> {
    const timestamp = serverTimestamp();
    const cleanedReminder = cleanUndefinedValues(reminder);

    // Use the provided ID instead of auto-generating one
    const reminderId = reminder.id;
    await setDoc(doc(this.db, "users", userId, "reminders", reminderId), {
      ...cleanedReminder,
      dueDate: Timestamp.fromDate(reminder.dueDate),
      reminderTime: reminder.reminderTime
        ? Timestamp.fromDate(reminder.reminderTime)
        : null,
      completedAt: reminder.completedAt
        ? Timestamp.fromDate(reminder.completedAt)
        : null,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    return reminderId;
  }

  async getReminder(
    userId: string,
    reminderId: string
  ): Promise<Reminder | null> {
    const docSnapshot = await getDoc(
      doc(this.db, "users", userId, "reminders", reminderId)
    );

    if (!docSnapshot || !docSnapshot.exists()) return null;

    const data = docSnapshot.data();
    return {
      id: docSnapshot.id,
      ...data,
      dueDate: safeToDate(data?.dueDate) || new Date(),
      reminderTime: safeToDate(data?.reminderTime),
      completedAt: safeToDate(data?.completedAt),
      createdAt: safeToDate(data?.createdAt) || new Date(),
      updatedAt: safeToDate(data?.updatedAt) || new Date(),
    } as Reminder;
  }

  async getRemindersByUserId(userId: string): Promise<Reminder[]> {
    const snapshot = await getDocs(
      query(
        collection(this.db, "users", userId, "reminders"),
        orderBy("dueDate", "asc")
      )
    );

    if (!snapshot || !snapshot.docs) {
      console.warn("Received null or invalid snapshot in getRemindersByUserId");
      return [];
    }

    return snapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        id: docSnapshot.id,
        ...data,
        dueDate: safeToDate(data?.dueDate) || new Date(),
        reminderTime: safeToDate(data?.reminderTime),
        completedAt: safeToDate(data?.completedAt),
        createdAt: safeToDate(data?.createdAt) || new Date(),
        updatedAt: safeToDate(data?.updatedAt) || new Date(),
      } as Reminder;
    });
  }

  async updateReminder(
    userId: string,
    reminderId: string,
    updates: Partial<Omit<Reminder, "id" | "createdAt" | "updatedAt">>
  ): Promise<void> {
    // Handle petIds field specially before cleaning undefined values
    const shouldClearPetIds =
      "petIds" in updates &&
      (updates.petIds === null || updates.petIds === undefined);

    const cleanedUpdates = cleanUndefinedValues(updates);
    const updateData: any = {
      ...cleanedUpdates,
      updatedAt: serverTimestamp(),
    };

    // If we need to clear petIds (when going from multi-pet to single-pet), explicitly delete the field
    if (shouldClearPetIds) {
      updateData.petIds = deleteField();
    }

    // Convert dates to timestamps
    if (updates.dueDate) {
      updateData.dueDate = Timestamp.fromDate(updates.dueDate);
    }
    if (updates.reminderTime !== undefined) {
      updateData.reminderTime = updates.reminderTime
        ? Timestamp.fromDate(updates.reminderTime)
        : null;
    }
    if (updates.completedAt !== undefined) {
      updateData.completedAt = updates.completedAt
        ? Timestamp.fromDate(updates.completedAt)
        : null;
    }

    await updateDoc(
      doc(this.db, "users", userId, "reminders", reminderId),
      updateData
    );
  }

  async deleteReminder(userId: string, reminderId: string): Promise<void> {
    const reminderDoc = doc(this.db, "users", userId, "reminders", reminderId);
    const reminderSnapshot = await getDoc(reminderDoc);

    if (!reminderSnapshot.exists()) {
      console.warn(
        `Reminder ${reminderId} not found in Firestore, skipping delete`
      );
      return; // Don't throw error, just skip silently
    }

    await deleteDoc(reminderDoc);
  }

  // ========== Vet Record Operations ==========

  async createVetRecord(
    userId: string,
    record: Omit<VetRecord, "createdAt" | "updatedAt">
  ): Promise<string> {
    const timestamp = serverTimestamp();
    const cleanedRecord = cleanUndefinedValues(record);

    // Use the provided ID instead of auto-generating one
    const recordId = record.id;
    await setDoc(doc(this.db, "users", userId, "vetRecords", recordId), {
      ...cleanedRecord,
      recordDate: Timestamp.fromDate(record.recordDate),
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    return recordId;
  }

  async getVetRecord(
    userId: string,
    recordId: string
  ): Promise<VetRecord | null> {
    const docSnapshot = await getDoc(
      doc(this.db, "users", userId, "vetRecords", recordId)
    );

    if (!docSnapshot || !docSnapshot.exists()) return null;

    const data = docSnapshot.data();
    return {
      id: docSnapshot.id,
      ...data,
      recordDate: safeToDate(data?.recordDate) || new Date(),
      createdAt: safeToDate(data?.createdAt) || new Date(),
      updatedAt: safeToDate(data?.updatedAt) || new Date(),
    } as VetRecord;
  }

  async getVetRecordsByPetId(
    userId: string,
    petId: string
  ): Promise<VetRecord[]> {
    const snapshot = await getDocs(
      query(
        collection(this.db, "users", userId, "vetRecords"),
        where("petId", "==", petId),
        orderBy("recordDate", "desc")
      )
    );

    if (!snapshot || !snapshot.docs) {
      console.warn("Received null or invalid snapshot in getVetRecordsByPetId");
      return [];
    }

    return snapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        id: docSnapshot.id,
        ...data,
        recordDate: safeToDate(data?.recordDate) || new Date(),
        createdAt: safeToDate(data?.createdAt) || new Date(),
        updatedAt: safeToDate(data?.updatedAt) || new Date(),
      } as VetRecord;
    });
  }

  async updateVetRecord(
    userId: string,
    recordId: string,
    updates: Partial<
      Omit<VetRecord, "id" | "petId" | "createdAt" | "updatedAt">
    >
  ): Promise<void> {
    const cleanedUpdates = cleanUndefinedValues(updates);
    const updateData: any = {
      ...cleanedUpdates,
      updatedAt: serverTimestamp(),
    };

    if (updates.recordDate) {
      updateData.recordDate = Timestamp.fromDate(updates.recordDate);
    }

    await updateDoc(
      doc(this.db, "users", userId, "vetRecords", recordId),
      updateData
    );
  }

  async deleteVetRecord(userId: string, recordId: string): Promise<void> {
    try {
      const docRef = doc(this.db, "users", userId, "vetRecords", recordId);

      await deleteDoc(docRef);
    } catch (error) {
      console.error("FirestoreService: Failed to delete vet record:", error);
      throw error;
    }
  }

  // ========== File Storage Operations ==========

  async uploadFile(
    userId: string,
    path: string,
    localUri: string
  ): Promise<string> {
    const reference = storage().ref(`users/${userId}/${path}`);
    await reference.putFile(localUri);
    return await reference.getDownloadURL();
  }

  async deleteFile(userId: string, path: string): Promise<void> {
    const reference = storage().ref(`users/${userId}/${path}`);
    await reference.delete();
  }

  // ========== Real-time Listeners ==========

  onUserChange(
    userId: string,
    callback: (user: User | null) => void
  ): () => void {
    return onSnapshot(
      doc(this.db, "users", userId),
      (docSnapshot) => {
        if (!docSnapshot || !docSnapshot.exists()) {
          callback(null);
          return;
        }

        const data = docSnapshot.data();
        if (!data) {
          callback(null);
          return;
        }

        callback({
          id: docSnapshot.id,
          ...data,
          createdAt: safeToDate(data?.createdAt) || new Date(),
          updatedAt: safeToDate(data?.updatedAt) || new Date(),
        } as User);
      },
      (error) => {
        console.error("Error in onUserChange listener:", error);
        callback(null);
      }
    );
  }

  onPetsChange(userId: string, callback: (pets: Pet[]) => void): () => void {
    return onSnapshot(
      query(
        collection(this.db, "users", userId, "pets"),
        orderBy("createdAt", "desc")
      ),
      (snapshot) => {
        if (!snapshot || !snapshot.docs) {
          console.warn("Received null or invalid snapshot in onPetsChange");
          callback([]);
          return;
        }

        const pets = snapshot.docs.map((docSnapshot) => {
          const data = docSnapshot.data();
          return {
            id: docSnapshot.id,
            ...data,
            dateOfBirth: safeToDate(data?.dateOfBirth),
            createdAt: safeToDate(data?.createdAt) || new Date(),
            updatedAt: safeToDate(data?.updatedAt) || new Date(),
          } as Pet;
        });
        callback(pets);
      },
      (error) => {
        console.error("Error in onPetsChange listener:", error);
        callback([]);
      }
    );
  }

  onRemindersChange(
    userId: string,
    callback: (reminders: Reminder[]) => void
  ): () => void {
    return onSnapshot(
      query(
        collection(this.db, "users", userId, "reminders"),
        orderBy("dueDate", "asc")
      ),
      (snapshot) => {
        if (!snapshot || !snapshot.docs) {
          console.warn(
            "Received null or invalid snapshot in onRemindersChange"
          );
          callback([]);
          return;
        }

        const reminders = snapshot.docs.map((docSnapshot) => {
          const data = docSnapshot.data();
          return {
            id: docSnapshot.id,
            ...data,
            dueDate: safeToDate(data?.dueDate) || new Date(),
            reminderTime: safeToDate(data?.reminderTime),
            completedAt: safeToDate(data?.completedAt),
            createdAt: safeToDate(data?.createdAt) || new Date(),
            updatedAt: safeToDate(data?.updatedAt) || new Date(),
          } as Reminder;
        });
        callback(reminders);
      },
      (error) => {
        console.error("Error in onRemindersChange listener:", error);
        callback([]);
      }
    );
  }

  // ========== Subscription Code Operations ==========

  async createSubscriptionCode(code: any): Promise<void> {
    await setDoc(doc(this.db, "subscriptionCodes", code.id), {
      code: code.code,
      ownerUserId: code.ownerUserId,
      ownerName: code.ownerName || null,
      redeemedByUserId: code.redeemedByUserId || null,
      redeemedAt: code.redeemedAt
        ? Timestamp.fromDate(new Date(code.redeemedAt))
        : null,
      revokedAt: code.revokedAt
        ? Timestamp.fromDate(new Date(code.revokedAt))
        : null,
      createdAt: serverTimestamp(),
    });
  }

  async getSubscriptionCodeById(codeId: string): Promise<any | null> {
    try {
      const docRef = doc(this.db, "subscriptionCodes", codeId);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        return null;
      }

      const docData = docSnap.data();
      if (!docData) {
        return null;
      }

      return {
        id: docSnap.id,
        code: docData.code,
        ownerUserId: docData.ownerUserId,
        ownerName: docData.ownerName,
        redeemedByUserId: docData.redeemedByUserId,
        createdAt: docData.createdAt?.toDate(),
        redeemedAt: docData.redeemedAt?.toDate(),
        revokedAt: docData.revokedAt?.toDate(),
      };
    } catch (error) {
      console.error('Failed to get subscription code by ID:', error);
      return null;
    }
  }

  async getSubscriptionCodeByCode(codeString: string): Promise<any | null> {
    const q = query(
      collection(this.db, "subscriptionCodes"),
      where("code", "==", codeString),
      limit(1)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const docData = snapshot.docs[0].data();

    const result = {
      id: snapshot.docs[0].id,
      code: docData.code,
      ownerUserId: docData.ownerUserId,
      ownerName: docData.ownerName,
      redeemedByUserId: docData.redeemedByUserId,
      createdAt: docData.createdAt?.toDate(),
      redeemedAt: docData.redeemedAt?.toDate(),
      revokedAt: docData.revokedAt?.toDate(),
    };
    return result;
  }

  async getSubscriptionCodeByOwner(userId: string): Promise<any | null> {
    const q = query(
      collection(this.db, "subscriptionCodes"),
      where("ownerUserId", "==", userId),
      limit(1)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    // Prefer the newest non-revoked code (owner may have revoked and re-generated)
    for (const docSnap of snapshot.docs) {
      const docData = docSnap.data();
      if (docData.revokedAt) {
        continue;
      }

      return {
        id: docSnap.id,
        code: docData.code,
        ownerUserId: docData.ownerUserId,
        ownerName: docData.ownerName,
        redeemedByUserId: docData.redeemedByUserId,
        createdAt: docData.createdAt?.toDate(),
        redeemedAt: docData.redeemedAt?.toDate(),
        revokedAt: docData.revokedAt?.toDate(),
      };
    }

    return null;
  }

  async updateSubscriptionCode(codeId: string, updates: any): Promise<void> {
    const updateData: any = {};

    if (updates.redeemedByUserId !== undefined) {
      updateData.redeemedByUserId = updates.redeemedByUserId || null;
    }

    if (updates.redeemedAt !== undefined) {
      updateData.redeemedAt = updates.redeemedAt
        ? Timestamp.fromDate(new Date(updates.redeemedAt))
        : null;
    }

    if (updates.revokedAt !== undefined) {
      updateData.revokedAt = updates.revokedAt
        ? Timestamp.fromDate(new Date(updates.revokedAt))
        : null;
    }

    updateData.updatedAt = serverTimestamp();

    await updateDoc(doc(this.db, "subscriptionCodes", codeId), updateData);
  }
}

export const firestoreService = FirestoreService.getInstance();
