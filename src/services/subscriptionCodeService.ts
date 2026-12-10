import { isDevMode } from "../config/devMode";
import { SubscriptionCode, User } from "../types";
import { subscriptionCodeDao } from "./dao/subscriptionCodeDao";
import { userDao } from "./dao/userDao";
import { firestoreService } from "./firestore/firestoreService";
import { subscriptionService } from "./subscriptionService";

class SubscriptionCodeService {
  /**
   * Generates a random subscription code in format: PAWSHARE-ABC123
   */
  private generateCode(): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "PAWSHARE-";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  /**
   * Generates a unique subscription code for a user
   * Only users with an active $4.99 "unlimited" subscription can generate codes
   */
  async generateCodeForUser(userId: string): Promise<SubscriptionCode> {
    // Verify user has active unlimited subscription
    const subscription = await subscriptionService.getCurrentSubscription(
      userId
    );
    if (
      !subscription ||
      subscription.tier !== "unlimited" ||
      !subscription.isActive
    ) {
      throw new Error(
        "Only users with an active Shared ($4.99) subscription can generate invite codes"
      );
    }

    // Check if user already has an active code
    const existingCode = await subscriptionCodeDao.getCodeByOwner(userId);
    if (existingCode && !existingCode.revokedAt) {
      return existingCode;
    }

    // Generate unique code
    let code = this.generateCode();
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const existing = await subscriptionCodeDao.getCodeByCode(code);
      if (!existing) break;
      code = this.generateCode();
      attempts++;
    }

    if (attempts >= maxAttempts) {
      throw new Error("Failed to generate unique code. Please try again.");
    }

    // Create the code
    const owner = await userDao.getUser(userId);
    const newCode: Omit<SubscriptionCode, "createdAt"> = {
      id: `code_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      code,
      ownerUserId: userId,
      ownerName: owner?.name,
      redeemedByUserId: undefined,
      redeemedAt: undefined,
      revokedAt: undefined,
    };

    // Save to SQLite
    const createdCode = await subscriptionCodeDao.createCode(newCode);

    // Also save to Firestore for security rules
    try {
      await firestoreService.createSubscriptionCode(createdCode);
    } catch (error) {
      console.error("❌ CRITICAL: Failed to sync subscription code to Firestore:", error);
      // This is critical - throw error so user knows it failed
      throw new Error("Failed to save invite code. Please try again.");
    }

    return createdCode;
  }

  /**
   * Validates and redeems a subscription code for a user
   */
  async redeemCode(code: string, userId: string): Promise<void> {
    const normalizedCode = code.trim().toUpperCase();

    // Find the code - first check local SQLite
    let subscriptionCode = await subscriptionCodeDao.getCodeByCode(normalizedCode);

    // If not found locally, check Firestore
    if (!subscriptionCode) {
      try {
        const firestoreCode = await firestoreService.getSubscriptionCodeByCode(normalizedCode);

        if (firestoreCode) {

          try {
            subscriptionCode = await subscriptionCodeDao.upsertCode(firestoreCode);
          } catch (syncError) {
            console.error('❌ Failed to sync code to local database:', syncError);
            // Continue anyway, we can use the Firestore data
            subscriptionCode = firestoreCode;
          }
        } else {
          console.log('❌ Code NOT found in Firestore');
        }
      } catch (error: any) {
        console.error('❌ Error fetching code from Firestore:', error);
        console.error('❌ Error message:', error?.message);
        console.error('❌ Error code:', error?.code);
        console.error('❌ Full error:', JSON.stringify(error, null, 2));
      }
    }

    if (!subscriptionCode) {
      console.error('❌ Code not found in SQLite or Firestore');
      throw new Error("Invalid code. Please check the code and try again.");
    }

    // Check if code has been revoked
    if (subscriptionCode.revokedAt) {
      throw new Error("This code has been deactivated and is no longer valid.");
    }

    // Check if code is already redeemed
    if (subscriptionCode.redeemedByUserId) {
      throw new Error("This code has already been used by another account.");
    }

    // Check if user is trying to redeem their own code
    if (subscriptionCode.ownerUserId === userId) {
      throw new Error("You cannot redeem your own invite code.");
    }

    // Verify the owner still has an active subscription
    const ownerSubscription = await subscriptionService.getCurrentSubscription(
      subscriptionCode.ownerUserId
    );
    if (
      !ownerSubscription ||
      ownerSubscription.tier !== "unlimited" ||
      !ownerSubscription.isActive
    ) {
      throw new Error(
        "This code is no longer valid. The subscription owner's plan is not active."
      );
    }

    // Redeem the code in SQLite
    await subscriptionCodeDao.redeemCode(subscriptionCode.id, userId);

    // Also update in Firestore
    try {
      await firestoreService.updateSubscriptionCode(subscriptionCode.id, {
        redeemedByUserId: userId,
        redeemedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Failed to sync code redemption to Firestore:", error);
      // Continue even if Firestore sync fails
    }

    // Link the user to this code in both SQLite and Firestore
    await userDao.updateUser(userId, {
      linkedSubscriptionCodeId: subscriptionCode.id,
    });

    try {
      await firestoreService.updateUser(userId, {
        linkedSubscriptionCodeId: subscriptionCode.id,
      });
    } catch (error) {
      console.error(
        "Failed to sync user linkedSubscriptionCodeId to Firestore:",
        error
      );
      throw new Error(
        "Failed to link your account. Please check your connection and try again."
      );
    }
  }

  /**
   * Unlinks a user from a subscription code (primary user removing secondary user)
   */
  async unlinkUser(ownerId: string): Promise<void> {
    // Get the owner's code
    const code = await subscriptionCodeDao.getCodeByOwner(ownerId);

    if (!code || !code.redeemedByUserId) {
      throw new Error("No linked user found.");
    }

    const secondaryUserId = code.redeemedByUserId;

    // Revoke the code in SQLite
    await subscriptionCodeDao.revokeCode(code.id);

    // Revoke in Firestore
    try {
      await firestoreService.updateSubscriptionCode(code.id, {
        revokedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Failed to sync code revocation to Firestore:", error);
    }

    // Unlink the secondary user in SQLite
    await userDao.updateUser(secondaryUserId, {
      linkedSubscriptionCodeId: undefined,
    });

    // Unlink in Firestore - need to use deleteField to actually remove the field
    try {
      await firestoreService.unlinkUserFromCode(secondaryUserId);
    } catch (error) {
      console.error("Failed to sync user unlink to Firestore:", error);
    }
  }

  /**
   * Gets the subscription code for a user
   * Checks both SQLite and Firestore to ensure sync
   */
  async getCodeForUser(userId: string): Promise<SubscriptionCode | null> {
    // First check local SQLite
    const localCode = await subscriptionCodeDao.getCodeByOwner(userId);

    // If we have a local code, verify it exists in Firestore
    if (localCode) {
      try {
        const firestoreCode = await firestoreService.getSubscriptionCodeById(localCode.id);

        // If code doesn't exist in Firestore, it's been deleted - remove from local DB
        if (!firestoreCode) {
          console.log('⚠️ Code exists locally but not in Firestore - cleaning up local code');
          await subscriptionCodeDao.revokeCode(localCode.id);
          return null;
        }

        // If Firestore code is revoked but local isn't, sync the state
        if (firestoreCode.revokedAt && !localCode.revokedAt) {
          console.log('⚠️ Code revoked in Firestore but not locally - syncing');
          await subscriptionCodeDao.revokeCode(localCode.id);
          return null;
        }

        if (firestoreCode.revokedAt) {
          return null;
        }

        return localCode;
      } catch (error) {
        console.error('Failed to verify code in Firestore:', error);
        // Return local code if Firestore check fails
        return localCode;
      }
    }

    // If no active local code, check Firestore
    try {
      const firestoreCode = await firestoreService.getSubscriptionCodeByOwner(userId);
      if (firestoreCode) {
        try {
          await subscriptionCodeDao.upsertCode(firestoreCode);
        } catch (syncError) {
          console.error('Failed to sync code from Firestore to local:', syncError);
        }

        // Revoked codes are inactive — owner can generate a new one
        if (firestoreCode.revokedAt) {
          return null;
        }

        return firestoreCode;
      }
    } catch (error) {
      console.error('Failed to fetch code from Firestore:', error);
    }

    return null;
  }

  /**
   * Gets the user who redeemed a code
   */
  async getLinkedUser(ownerId: string): Promise<User | null> {
    const code = await subscriptionCodeDao.getCodeByOwner(ownerId);

    if (!code || !code.redeemedByUserId || code.revokedAt) {
      return null;
    }

    return await userDao.getUser(code.redeemedByUserId);
  }

  /**
   * Gets the owner of a code that the user redeemed
   */
  async getCodeOwner(userId: string): Promise<User | null> {
    const code = await subscriptionCodeDao.getCodeByRedeemer(userId);

    if (!code || code.revokedAt) {
      return null;
    }

    const localOwner = await userDao.getUser(code.ownerUserId);
    if (localOwner) return localOwner;

    // Prefer owner name stored on the invite code (no extra user-doc read needed)
    try {
      const firestoreCode = await firestoreService.getSubscriptionCodeById(
        code.id
      );
      if (firestoreCode?.ownerName) {
        return {
          id: code.ownerUserId,
          name: firestoreCode.ownerName,
          email: "",
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }
    } catch (error) {
      console.error("Failed to fetch invite code from Firestore:", error);
    }

    if (code.ownerName) {
      return {
        id: code.ownerUserId,
        name: code.ownerName,
        email: "",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    // Fall back to Firestore user profile (requires shared-access rules)
    try {
      return await firestoreService.getUser(code.ownerUserId);
    } catch (error) {
      console.error("Failed to fetch code owner from Firestore:", error);
      return {
        id: code.ownerUserId,
        name: "Shared account",
        email: "",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }
  }

  /**
   * Syncs existing subscription codes from SQLite to Firestore
   * Used for migration or fixing missing Firestore data
   */
  async syncCodesToFirestore(): Promise<void> {
    try {
      // Get all codes from SQLite
      const allCodes = await subscriptionCodeDao.getAllCodes();

      for (const code of allCodes) {
        try {
          await firestoreService.createSubscriptionCode(code);
          // Also sync the user linkage if code is redeemed
          if (code.redeemedByUserId) {
            await firestoreService.updateUser(code.redeemedByUserId, {
              linkedSubscriptionCodeId: code.id,
            });
          }
        } catch (error: any) {
          // Ignore already exists errors
          if (error.code !== "already-exists") {
            console.error(`Failed to sync code ${code.code}:`, error);
          }
        }
      }
    } catch (error) {
      console.error("Failed to sync codes to Firestore:", error);
    }
  }

  /**
   * Checks if a user has access via legacy, own subscription, or linked subscription
   */
  async hasAccess(userId: string): Promise<boolean> {
    // DEV MODE: Always grant access
    if (isDevMode()) {
      return true;
    }

    const user = await userDao.getUser(userId);
    if (!user) return false;

    // 1. Legacy user (grandfathered)
    if (user.legacyAccess) return true;

    // 2. Has own active subscription
    const subscription = await subscriptionService.getCurrentSubscription(
      userId
    );
    if (subscription && subscription.isActive) return true;

    // 3. Linked to someone else's active subscription
    if (user.linkedSubscriptionCodeId) {
      const code = await subscriptionCodeDao.getCodeById(
        user.linkedSubscriptionCodeId
      );
      if (code && !code.revokedAt) {
        const ownerSubscription =
          await subscriptionService.getCurrentSubscription(code.ownerUserId);
        if (
          ownerSubscription &&
          ownerSubscription.isActive &&
          ownerSubscription.tier === "unlimited"
        ) {
          return true;
        }
      }
    }

    return false;
  }
}

export const subscriptionCodeService = new SubscriptionCodeService();
