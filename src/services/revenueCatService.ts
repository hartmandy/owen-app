import Purchases, {
  CustomerInfo,
  PurchasesPackage,
  LOG_LEVEL,
} from 'react-native-purchases';
import { Platform } from 'react-native';
import {
  assertRevenueCatApiKeyConfigured,
  REVENUECAT_CONFIG,
} from '../config/revenuecat';
import { SubscriptionStatus, SubscriptionTier } from './subscriptionService';
import firestore from '@react-native-firebase/firestore';
import { getAuth } from '@react-native-firebase/auth';
import { isDevMode } from '../config/devMode';

class RevenueCatService {
  private isConfigured = false;
  private isLoggingOut = false;

  /**
   * Initialize RevenueCat SDK
   * Should be called once on app startup
   */
  async configure(userId: string): Promise<void> {
    try {
      assertRevenueCatApiKeyConfigured();

      // Enable debug logs in development
      if (__DEV__) {
        Purchases.setLogLevel(LOG_LEVEL.DEBUG);
      }

      if (!this.isConfigured) {
        Purchases.configure({
          apiKey: REVENUECAT_CONFIG.apiKey,
          appUserID: userId,
        });

        Purchases.addCustomerInfoUpdateListener(this.handleCustomerInfoUpdate);
        this.isConfigured = true;
        console.log('✅ RevenueCat configured for user:', userId);
      } else {
        await this.logIn(userId);
      }
    } catch (error) {
      console.error('❌ Failed to configure RevenueCat:', error);
      throw error;
    }
  }

  /**
   * Called whenever RevenueCat detects a subscription change
   * This happens automatically when subscriptions renew, expire, etc.
   */
  private handleCustomerInfoUpdate = async (customerInfo: CustomerInfo) => {
    if (this.isLoggingOut) {
      return;
    }

    console.log('📱 RevenueCat subscription update received');

    try {
      const status = this.parseCustomerInfo(customerInfo);
      await this.syncToFirebase(status);
    } catch (error) {
      console.error('Failed to handle subscription update:', error);
    }
  };

  /**
   * Get current subscription status from RevenueCat
   */
  async getSubscriptionStatus(userId: string): Promise<SubscriptionStatus | null> {
    try {
      if (isDevMode()) {
        return null;
      }

      const firebaseUser = getAuth().currentUser;
      if (!firebaseUser || firebaseUser.uid !== userId) {
        return null;
      }

      const customerInfo = await Purchases.getCustomerInfo();
      return this.parseCustomerInfo(customerInfo);
    } catch (error) {
      console.error('Failed to get subscription status from RevenueCat:', error);
      return null;
    }
  }

  /**
   * Parse RevenueCat CustomerInfo into our SubscriptionStatus format
   */
  private parseCustomerInfo(customerInfo: CustomerInfo): SubscriptionStatus | null {
    const entitlement = customerInfo.entitlements.active[REVENUECAT_CONFIG.entitlementIdentifier];

    if (!entitlement) {
      return null;
    }

    // Determine tier from product identifier
    let tier: SubscriptionTier = 'household';
    if (
      entitlement.productIdentifier === REVENUECAT_CONFIG.products.unlimited ||
      entitlement.productIdentifier === '002'
    ) {
      tier = 'unlimited';
    }

    return {
      tier,
      isActive: true, // If entitlement exists in active, it's active
      expirationDate: entitlement.expirationDate
        ? new Date(entitlement.expirationDate)
        : undefined,
      productId: entitlement.productIdentifier,
      originalTransactionId: customerInfo.originalAppUserId,
    };
  }

  /**
   * Sync subscription status to Firebase
   * This ensures Firebase is always up-to-date with Apple/Google
   */
  private async syncToFirebase(status: SubscriptionStatus | null): Promise<void> {
    try {
      const firebaseUser = getAuth().currentUser;
      if (!firebaseUser) {
        return;
      }

      const userId = await Purchases.getAppUserID();

      // Skip anonymous RevenueCat users and mismatched IDs (e.g. during logOut)
      if (userId !== firebaseUser.uid) {
        return;
      }

      if (!status || !status.isActive) {
        // Subscription is inactive - update Firebase
        await firestore()
          .collection('subscriptions')
          .doc(userId)
          .set(
            {
              isActive: false,
              updatedAt: firestore.Timestamp.now(),
            },
            { merge: true }
          );
        return;
      }

      // Subscription is active - update Firebase with full details
      await firestore()
        .collection('subscriptions')
        .doc(userId)
        .set(
          {
            tier: status.tier,
            isActive: true,
            expirationDate: status.expirationDate
              ? firestore.Timestamp.fromDate(status.expirationDate)
              : null,
            productId: status.productId,
            platform: Platform.OS,
            updatedAt: firestore.Timestamp.now(),
          },
          { merge: true }
        );

      console.log('✅ Synced subscription to Firebase');
    } catch (error) {
      console.error('❌ Failed to sync subscription to Firebase:', error);
    }
  }

  /**
   * Get available subscription packages
   * Returns packages from both household and unlimited offerings
   */
  async getOfferings(): Promise<PurchasesPackage[]> {
    try {
      const offerings = await Purchases.getOfferings();
      const packages: PurchasesPackage[] = [];

      // Prefer the dashboard "Current" offering (works with a new RevenueCat project)
      if (offerings.current?.availablePackages.length) {
        console.log(
          `✅ Using RevenueCat current offering: ${offerings.current.identifier}`
        );
        return offerings.current.availablePackages;
      }

      const offeringIds = [
        REVENUECAT_CONFIG.offerings.both,
        REVENUECAT_CONFIG.offerings.household,
        REVENUECAT_CONFIG.offerings.unlimited,
      ].filter(Boolean);

      for (const offeringId of offeringIds) {
        const offering = offerings.all[offeringId];
        if (offering?.availablePackages.length) {
          packages.push(...offering.availablePackages);
        }
      }

      if (packages.length === 0) {
        console.warn(
          'No offerings available from RevenueCat. Set a Current Offering in the RevenueCat dashboard or add offering IDs to .env.'
        );
      } else {
        console.log(`✅ Found ${packages.length} subscription packages from RevenueCat`);
      }

      return packages;
    } catch (error) {
      console.error('Failed to get offerings from RevenueCat:', error);
      return [];
    }
  }

  /**
   * Purchase by App Store / Play Store product identifier
   */
  async purchaseProduct(productId: string): Promise<CustomerInfo> {
    const packages = await this.getOfferings();
    const pkg = packages.find((p) => p.product.identifier === productId);

    if (!pkg) {
      throw new Error(`Subscription product "${productId}" is not available`);
    }

    return this.purchasePackage(pkg);
  }

  /**
   * Purchase a subscription package
   */
  async purchasePackage(pkg: PurchasesPackage): Promise<CustomerInfo> {
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);

      // Sync immediately after purchase
      const status = this.parseCustomerInfo(customerInfo);
      await this.syncToFirebase(status);

      return customerInfo;
    } catch (error: any) {
      // User cancelled purchase
      if (error.userCancelled) {
        throw new Error('PURCHASE_CANCELLED');
      }

      console.error('Purchase failed:', error);
      throw error;
    }
  }

  /**
   * Restore previous purchases
   */
  async restorePurchases(): Promise<CustomerInfo> {
    try {
      const customerInfo = await Purchases.restorePurchases();

      // Sync after restore
      const status = this.parseCustomerInfo(customerInfo);
      await this.syncToFirebase(status);

      return customerInfo;
    } catch (error) {
      console.error('Restore purchases failed:', error);
      throw error;
    }
  }

  /**
   * Log in a user (switch users)
   */
  async logIn(userId: string): Promise<void> {
    try {
      const { customerInfo } = await Purchases.logIn(userId);

      // Sync after login
      const status = this.parseCustomerInfo(customerInfo);
      await this.syncToFirebase(status);
    } catch (error) {
      console.error('RevenueCat login failed:', error);
      throw error;
    }
  }

  /**
   * Log out current user
   */
  async logOut(): Promise<void> {
    this.isLoggingOut = true;
    try {
      await Purchases.logOut();
    } catch (error) {
      console.error('RevenueCat logout failed:', error);
    } finally {
      this.isLoggingOut = false;
    }
  }
}

export const revenueCatService = new RevenueCatService();
