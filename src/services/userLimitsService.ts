import I18n from "@/src/i18n/i18n";
import { userDao } from "./dao/userDao";
import { firestoreService } from "./firestore/firestoreService";
import { subscriptionCodeService } from "./subscriptionCodeService";
import { subscriptionService, SubscriptionTier } from "./subscriptionService";

export interface UserLimits {
  maxPets: number;
  maxReminders: number;
  maxVetRecordsPerPet: number;
  maxFileStorageMB: number;
  tier: SubscriptionTier;
}

export interface LimitCheckResult {
  allowed: boolean;
  message?: string;
  currentCount?: number;
  maxCount?: number;
  requiresUpgrade?: boolean;
  suggestedTier?: SubscriptionTier;
}

export interface StorageUsage {
  totalUsageMB: number;
  limitMB: number;
  tier: SubscriptionTier;
}

export class UserLimitsService {
  private static instance: UserLimitsService;

  private getBaseLimits(): UserLimits {
    return {
      maxPets: 10,
      maxReminders: 200,
      maxVetRecordsPerPet: 50,
      maxFileStorageMB: 100, // Household tier: 100MB
      tier: "household",
    };
  }

  private getLimitsForTier(tier: SubscriptionTier): UserLimits {
    const baseLimits = this.getBaseLimits();

    switch (tier) {
      case "household":
        return {
          ...baseLimits,
          maxFileStorageMB: 100, // 100MB
          tier: "household",
        };
      case "unlimited":
        return {
          ...baseLimits,
          maxFileStorageMB: -1, // Unlimited
          tier: "unlimited",
        };
      default:
        return baseLimits;
    }
  }

  private constructor() {}

  static getInstance(): UserLimitsService {
    if (!UserLimitsService.instance) {
      UserLimitsService.instance = new UserLimitsService();
    }
    return UserLimitsService.instance;
  }

  /** Shared-account pets live under the primary owner's Firestore path. */
  private async getDataOwnerId(userId: string): Promise<string> {
    try {
      const owner = await subscriptionCodeService.getCodeOwner(userId);
      if (owner && owner.id !== userId) {
        return owner.id;
      }
    } catch (error) {
      console.error("Failed to resolve data owner for limits:", error);
    }
    return userId;
  }

  private async getEffectiveTier(userId: string): Promise<SubscriptionTier> {
    const user = await userDao.getUser(userId);
    if (user?.legacyAccess) {
      return "unlimited";
    }

    if (user?.linkedSubscriptionCodeId) {
      try {
        const owner = await subscriptionCodeService.getCodeOwner(userId);
        if (owner) {
          const ownerSub = await subscriptionService.getCurrentSubscription(
            owner.id
          );
          if (ownerSub?.isActive) {
            return ownerSub.tier;
          }
        }
      } catch (error) {
        console.error("Failed to resolve owner tier for linked user:", error);
      }
    }

    const subscription = await subscriptionService.getCurrentSubscription(
      userId
    );
    return subscription?.isActive ? subscription.tier : "household";
  }

  async getLimits(userId: string): Promise<UserLimits> {
    try {
      const tier = await this.getEffectiveTier(userId);
      return this.getLimitsForTier(tier);
    } catch (error) {
      return this.getBaseLimits();
    }
  }

  async checkPetLimit(userId: string): Promise<LimitCheckResult> {
    try {
      const dataOwnerId = await this.getDataOwnerId(userId);
      const pets = await firestoreService.getPetsByUserId(dataOwnerId);
      const limits = await this.getLimits(userId);
      const currentCount = pets.length;
      const maxCount = limits.maxPets;

      if (currentCount >= maxCount) {
        return {
          allowed: false,
          message: I18n.t("limits.maxPetsReached", { max: maxCount }),
          currentCount,
          maxCount,
        };
      }

      return { allowed: true, currentCount, maxCount };
    } catch (error) {
      return { allowed: true };
    }
  }

  async checkReminderLimit(userId: string): Promise<LimitCheckResult> {
    try {
      const dataOwnerId = await this.getDataOwnerId(userId);
      const reminders = await firestoreService.getRemindersByUserId(dataOwnerId);
      const limits = await this.getLimits(userId);
      const currentCount = reminders.length;
      const maxCount = limits.maxReminders;

      if (currentCount >= maxCount) {
        return {
          allowed: false,
          message: I18n.t("limits.maxRemindersReached", { max: maxCount }),
          currentCount,
          maxCount,
        };
      }

      return { allowed: true, currentCount, maxCount };
    } catch (error) {
      return { allowed: true };
    }
  }

  async checkVetRecordLimit(
    userId: string,
    petId: string
  ): Promise<LimitCheckResult> {
    try {
      const dataOwnerId = await this.getDataOwnerId(userId);
      const vetRecords = await firestoreService.getVetRecordsByPetId(
        dataOwnerId,
        petId
      );
      const limits = await this.getLimits(userId);
      const currentCount = vetRecords.length;
      const maxCount = limits.maxVetRecordsPerPet;

      if (currentCount >= maxCount) {
        return {
          allowed: false,
          message: I18n.t("limits.maxVetRecordsReached", { max: maxCount }),
          currentCount,
          maxCount,
        };
      }

      return { allowed: true, currentCount, maxCount };
    } catch (error) {
      return { allowed: true };
    }
  }

  async checkStorageLimit(
    userId: string,
    additionalSizeMB: number = 0
  ): Promise<LimitCheckResult> {
    try {
      const storageUsage = await this.getStorageUsage(userId);
      const projectedUsage = storageUsage.totalUsageMB + additionalSizeMB;
      const isUnlimited = storageUsage.limitMB === -1;

      if (!isUnlimited && projectedUsage >= storageUsage.limitMB) {
        // Always suggest unlimited when storage limit is reached
        const suggestedTier: SubscriptionTier = "unlimited";

        return {
          allowed: false,
          message: I18n.t("limits.storageLimit.exceeded", {
            current: Math.round(projectedUsage),
            limit: storageUsage.limitMB,
          }),
          currentCount: Math.round(storageUsage.totalUsageMB),
          maxCount: storageUsage.limitMB,
          requiresUpgrade: true,
          suggestedTier,
        };
      }

      return {
        allowed: true,
        currentCount: Math.round(storageUsage.totalUsageMB),
        maxCount: storageUsage.limitMB,
      };
    } catch (error) {
      return { allowed: true };
    }
  }

  async getStorageUsage(userId: string): Promise<StorageUsage> {
    try {
      const limits = await this.getLimits(userId);
      const dataOwnerId = await this.getDataOwnerId(userId);
      const pets = await firestoreService.getPetsByUserId(dataOwnerId);

      let totalUsageMB = 0;

      // Calculate storage usage from pet photos and vet record files
      for (const pet of pets) {
        // Pet photo storage (estimate 1MB per photo)
        if (pet.photoUri) {
          totalUsageMB += 1;
        }

        // Vet record files storage
        const vetRecords = await firestoreService.getVetRecordsByPetId(
          dataOwnerId,
          pet.id
        );
        for (const record of vetRecords) {
          if (record.filePath) {
            // Estimate 2MB per vet record file (PDFs, images)
            totalUsageMB += 2;
          }
        }
      }

      return {
        totalUsageMB,
        limitMB: limits.maxFileStorageMB,
        tier: limits.tier,
      };
    } catch (error) {
      const baseLimits = this.getBaseLimits();
      return {
        totalUsageMB: 0,
        limitMB: baseLimits.maxFileStorageMB,
        tier: baseLimits.tier,
      };
    }
  }

  async isUpgradeRequired(
    userId: string,
    operation: "pet" | "reminder" | "vetRecord" | "storage",
    additionalData?: any
  ): Promise<{
    required: boolean;
    suggestedTier?: SubscriptionTier;
    message?: string;
  }> {
    try {
      let checkResult: LimitCheckResult;

      switch (operation) {
        case "pet":
          checkResult = await this.checkPetLimit(userId);
          break;
        case "reminder":
          checkResult = await this.checkReminderLimit(userId);
          break;
        case "vetRecord":
          checkResult = await this.checkVetRecordLimit(
            userId,
            additionalData?.petId
          );
          break;
        case "storage":
          checkResult = await this.checkStorageLimit(
            userId,
            additionalData?.sizeMB || 0
          );
          break;
        default:
          return { required: false };
      }

      return {
        required: !checkResult.allowed && !!checkResult.requiresUpgrade,
        suggestedTier: checkResult.suggestedTier,
        message: checkResult.message,
      };
    } catch (error) {
      return { required: false };
    }
  }

  // Cleanup service for old completed reminders
  async cleanupOldReminders(
    userId: string,
    olderThanDays: number = 180
  ): Promise<number> {
    try {
      const reminders = await firestoreService.getRemindersByUserId(userId);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

      const oldCompletedReminders = reminders.filter(
        (reminder) => reminder.completedAt && reminder.completedAt < cutoffDate
      );

      let deletedCount = 0;
      for (const reminder of oldCompletedReminders) {
        try {
          await firestoreService.deleteReminder(userId, reminder.id);
          deletedCount++;
        } catch (error) {
          console.error("Error deleting old reminder:", reminder.id, error);
        }
      }

      return deletedCount;
    } catch (error) {
      console.error("Error during reminder cleanup:", error);
      return 0;
    }
  }

  async getUserUsageSummary(userId: string) {
    try {
      const dataOwnerId = await this.getDataOwnerId(userId);
      const [pets, reminders, limits, storageUsage] = await Promise.all([
        firestoreService.getPetsByUserId(dataOwnerId),
        firestoreService.getRemindersByUserId(dataOwnerId),
        this.getLimits(userId),
        this.getStorageUsage(userId),
      ]);

      let totalVetRecords = 0;
      for (const pet of pets) {
        const vetRecords = await firestoreService.getVetRecordsByPetId(
          dataOwnerId,
          pet.id
        );
        totalVetRecords += vetRecords.length;
      }

      const isStorageUnlimited = storageUsage.limitMB === -1;

      return {
        pets: {
          current: pets.length,
          max: limits.maxPets,
          percentage: Math.round((pets.length / limits.maxPets) * 100),
        },
        reminders: {
          current: reminders.length,
          max: limits.maxReminders,
          percentage: Math.round(
            (reminders.length / limits.maxReminders) * 100
          ),
        },
        vetRecords: {
          current: totalVetRecords,
          max: limits.maxVetRecordsPerPet * pets.length,
        },
        storage: {
          current: Math.round(storageUsage.totalUsageMB),
          max: storageUsage.limitMB,
          percentage: isStorageUnlimited
            ? 0
            : Math.round(
                (storageUsage.totalUsageMB / storageUsage.limitMB) * 100
              ),
          isUnlimited: isStorageUnlimited,
        },
        subscription: {
          tier: limits.tier,
        },
      };
    } catch (error) {
      return null;
    }
  }
}

export const userLimitsService = UserLimitsService.getInstance();
