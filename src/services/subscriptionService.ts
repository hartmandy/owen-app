import firestore from "@react-native-firebase/firestore";
import { getAuth } from "@react-native-firebase/auth";
import { Platform } from "react-native";
import * as RNIap from "react-native-iap";
import { DEV_SUBSCRIPTION, isDevMode } from "../config/devMode";
import { useUserStore } from "../store/useUserStore";
import { dataService } from "./dataService";
import { revenueCatService } from "./revenueCatService";

export type SubscriptionTier = "household" | "unlimited";

export interface SubscriptionStatus {
  tier: SubscriptionTier;
  isActive: boolean;
  expirationDate?: Date;
  productId?: string;
  originalTransactionId?: string;
}

export interface SubscriptionProduct {
  productId: string;
  price: string;
  priceAmountMicros: number;
  currency: string;
  title: string;
  description: string;
  tier: SubscriptionTier;
  storageLimit: number; // in MB, -1 for unlimited
}

class SubscriptionService {
  private products: SubscriptionProduct[] = [];
  private isInitialized = false;

  // Product IDs — must match App Store Connect, Google Play, and RevenueCat
  private readonly PRODUCT_IDS = {
    household: "001",
    unlimited: "002",
  };

  /** RevenueCat handles store purchases on both iOS and Android. */
  private usesRevenueCatForStore(): boolean {
    return !isDevMode();
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    if (this.usesRevenueCatForStore()) {
      this.isInitialized = true;
      return;
    }

    try {
      // Initialize IAP connection first
      await RNIap.initConnection();

      // Load products from App Store/Play Store
      await this.loadProducts();
      this.isInitialized = true;
    } catch (error: any) {
      console.error("❌ Failed to initialize subscription service:", error);

      // For development/testing when IAP is not available
      if (
        error?.code === "E_IAP_NOT_AVAILABLE" ||
        error?.message?.includes("E_IAP_NOT_AVAILABLE")
      ) {
        console.warn("⚠️ IAP NOT AVAILABLE - Using fallback products (NO REAL CHARGES)");
        this.products = this.getFallbackProducts();
        this.isInitialized = true;
        return;
      }

      // If any other error, use fallback products so app doesn't crash
      console.warn("⚠️ Using FALLBACK products due to initialization error");
      this.products = this.getFallbackProducts();
      this.isInitialized = true;
    }
  }

  private async loadProducts(): Promise<void> {
    try {
      const productIds = Object.values(this.PRODUCT_IDS);

      const products = await RNIap.getSubscriptions({ skus: productIds });

      if (products && products.length > 0) {
        this.products = products.map((product) => {
          const tier = this.getTierFromProductId(product.productId);

          // Handle platform-specific properties
          let price = this.getFallbackPrice(tier);
          let priceAmountMicros = this.getFallbackPriceMicros(tier);
          let currency = "USD";

          if (Platform.OS === "ios") {
            // iOS has these properties on the base object
            const iosProduct = product as any;
            price = iosProduct.localizedPrice || iosProduct.price || price;
            priceAmountMicros = iosProduct.price
              ? Math.round(iosProduct.price * 1000000)
              : priceAmountMicros;
            currency = iosProduct.currency || currency;
          } else if (
            Platform.OS === "android" &&
            product.platform === "android"
          ) {
            // Android has pricing in subscriptionOfferDetails
            const androidProduct = product as any;
            if (androidProduct.subscriptionOfferDetails?.length > 0) {
              const offer = androidProduct.subscriptionOfferDetails[0];
              if (offer.pricingPhases?.pricingPhaseList?.length > 0) {
                const phase = offer.pricingPhases.pricingPhaseList[0];
                price = phase.formattedPrice || price;
                priceAmountMicros = parseInt(
                  phase.priceAmountMicros || priceAmountMicros.toString()
                );
                currency = phase.priceCurrencyCode || currency;
              }
            }
          }

          return {
            productId: product.productId,
            price,
            priceAmountMicros,
            currency,
            title: product.title || this.getFallbackTitle(tier),
            description:
              product.description || this.getFallbackDescription(tier),
            tier,
            storageLimit: this.getStorageLimitForTier(tier),
          };
        });
      } else {
        // Fallback for development/testing
        console.warn("⚠️ No products returned - Using FALLBACK products (NO REAL CHARGES)");
        this.products = this.getFallbackProducts();
      }
    } catch (error) {
      console.error("❌ Failed to load products:", error);
      // Use fallback products for development
      console.warn("⚠️ Using FALLBACK products (NO REAL CHARGES)");
      this.products = this.getFallbackProducts();
    }
  }

  private getTierFromProductId(productId: string): SubscriptionTier {
    if (
      productId === "001" ||
      productId === this.PRODUCT_IDS.household ||
      productId.includes("household")
    ) {
      return "household";
    }
    if (
      productId === "002" ||
      productId === this.PRODUCT_IDS.unlimited ||
      productId.includes("unlimited")
    ) {
      return "unlimited";
    }

    return "household";
  }

  private getFallbackProducts(): SubscriptionProduct[] {
    return [
      {
        productId: this.PRODUCT_IDS.household,
        price: "$0.99",
        priceAmountMicros: 990000,
        currency: "USD",
        title: "Household Plan",
        description:
          "Perfect for most pet owners. 100MB storage for photos and documents.",
        tier: "household",
        storageLimit: 100,
      },
      {
        productId: this.PRODUCT_IDS.unlimited,
        price: "$4.99",
        priceAmountMicros: 4990000,
        currency: "USD",
        title: "Shared Plan",
        description:
          "Share full access with one family member. Unlimited storage for all your pet memories.",
        tier: "unlimited",
        storageLimit: -1,
      },
    ];
  }

  private getFallbackPrice(tier: SubscriptionTier): string {
    return tier === "household" ? "$0.99" : "$4.99";
  }

  private getFallbackPriceMicros(tier: SubscriptionTier): number {
    return tier === "household" ? 990000 : 4990000;
  }

  private getFallbackTitle(tier: SubscriptionTier): string {
    return tier === "household" ? "Household Plan" : "Shared Plan";
  }

  private getFallbackDescription(tier: SubscriptionTier): string {
    return tier === "household"
      ? "Perfect for most pet owners. 100MB storage for photos and documents."
      : "Share full access with one family member. Unlimited storage for all your pet memories.";
  }

  private getStorageLimitForTier(tier: SubscriptionTier): number {
    switch (tier) {
      case "household":
        return 100; // 100MB
      case "unlimited":
        return -1; // Unlimited
      default:
        return 100; // Default to household limits
    }
  }

  async getProducts(): Promise<SubscriptionProduct[]> {
    // DEV MODE: Return fallback products immediately without IAP initialization
    if (isDevMode()) {
      return this.getFallbackProducts();
    }

    if (this.usesRevenueCatForStore()) {
      return this.loadProductsFromRevenueCat();
    }

    if (!this.isInitialized) {
      await this.initialize();
    }
    return this.products;
  }

  private async loadProductsFromRevenueCat(): Promise<SubscriptionProduct[]> {
    try {
      const packages = await revenueCatService.getOfferings();

      if (packages.length === 0) {
        console.warn("⚠️ No RevenueCat packages — using fallback products");
        return this.getFallbackProducts();
      }

      return packages.map((pkg) => {
        const tier = this.getTierFromProductId(pkg.product.identifier);
        return {
          productId: pkg.product.identifier,
          price: pkg.product.priceString,
          priceAmountMicros: Math.round(pkg.product.price * 1_000_000),
          currency: pkg.product.currencyCode,
          title: pkg.product.title,
          description: pkg.product.description,
          tier,
          storageLimit: this.getStorageLimitForTier(tier),
        };
      });
    } catch (error) {
      console.error("❌ Failed to load RevenueCat products:", error);
      return this.getFallbackProducts();
    }
  }

  private async syncLocalSubscriptionFromRevenueCat(
    userId: string
  ): Promise<void> {
    const status = await revenueCatService.getSubscriptionStatus(userId);
    if (status) {
      await dataService.updateUserSubscription(status);
    }
  }

  async getProduct(
    tier: SubscriptionTier
  ): Promise<SubscriptionProduct | null> {
    const products = await this.getProducts();
    return products.find((p) => p.tier === tier) || null;
  }

  async purchaseSubscription(productId: string): Promise<boolean> {
    try {

      // DEV MODE: Simulate successful purchase
      if (isDevMode()) {
        const tier = this.getTierFromProductId(productId);

        const user = useUserStore.getState().user;
        if (user?.id) {
          const subscriptionStatus: SubscriptionStatus = {
            tier,
            isActive: true,
            expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
            productId,
          };
          await dataService.updateUserSubscription(subscriptionStatus);
        }

        return true;
      }

      if (this.usesRevenueCatForStore()) {
        await revenueCatService.purchaseProduct(productId);
        const user = useUserStore.getState().user;
        if (user?.id) {
          await this.syncLocalSubscriptionFromRevenueCat(user.id);
        }
        return true;
      }

      const purchaseResult = await RNIap.requestSubscription({
        sku: productId,
      });

      if (purchaseResult) {        const purchase = Array.isArray(purchaseResult)
          ? purchaseResult[0]
          : purchaseResult;
        await this.verifyPurchase(purchaseResult);
        return true;
      }

      return false;
    } catch (error: any) {
      console.error("❌ Purchase failed:", error);

      if (error?.message === "PURCHASE_CANCELLED") {
        return false;
      }

      // Check if user cancelled the purchase
      if (
        error?.code === "E_USER_CANCELLED" ||
        error?.message?.includes("cancelled") ||
        error?.userInfo?.NSLocalizedDescription?.includes("cancelled")
      ) {
        return false;
      }

      throw error;
    }
  }

  private async verifyPurchase(purchaseResult: any): Promise<void> {
    try {
      const user = useUserStore.getState().user;
      if (!user?.id) {
        throw new Error("User not authenticated");
      }

      const tier = this.getTierFromProductId(purchaseResult.productId);
      const expirationDate = new Date();
      expirationDate.setMonth(expirationDate.getMonth() + 1); // Monthly subscription

      const subscriptionStatus: SubscriptionStatus = {
        tier,
        isActive: true,
        expirationDate,
        productId: purchaseResult.productId,
        originalTransactionId:
          purchaseResult.transactionId ||
          purchaseResult.originalTransactionIdentifierIOS ||
          purchaseResult.purchaseToken,
      };

      // Store subscription in Firebase
      await this.saveSubscriptionToFirebase(
        user.id,
        subscriptionStatus,
        purchaseResult
      );

      // Update local user data
      await dataService.updateUserSubscription(subscriptionStatus);
    } catch (error) {
      console.error("Failed to verify purchase:", error);
      throw error;
    }
  }

  private async saveSubscriptionToFirebase(
    userId: string,
    subscription: SubscriptionStatus,
    receipt: any
  ): Promise<void> {
    try {
      const subscriptionData = {
        ...subscription,
        userId,
        receipt:
          Platform.OS === "ios"
            ? receipt.transactionReceipt || receipt
            : receipt,
        platform: Platform.OS,
        purchaseDate: firestore.Timestamp.now(),
        updatedAt: firestore.Timestamp.now(),
      };

      await firestore()
        .collection("subscriptions")
        .doc(userId)
        .set(subscriptionData, { merge: true });
    } catch (error) {
      console.error("Failed to save subscription to Firebase:", error);
      throw error;
    }
  }

  private parseFirestoreSubscription(
    data: FirebaseFirestoreTypes.DocumentData
  ): SubscriptionStatus {
    return {
      tier: data.tier || "household",
      isActive: data.isActive === true,
      expirationDate: data.expirationDate?.toDate?.() || undefined,
      productId: data.productId,
      originalTransactionId: data.originalTransactionId,
    };
  }

  private async getSubscriptionFromFirestore(
    userId: string
  ): Promise<SubscriptionStatus | null> {
    const subscriptionDoc = await firestore()
      .collection("subscriptions")
      .doc(userId)
      .get();

    if (subscriptionDoc.exists()) {
      const data = subscriptionDoc.data();
      if (data) {
        return this.parseFirestoreSubscription(data);
      }
    }

    return null;
  }

  async getCurrentSubscription(
    userId: string
  ): Promise<SubscriptionStatus | null> {
    try {
      // DEV MODE: Return dev subscription if enabled
      if (isDevMode()) {
        return {
          tier: DEV_SUBSCRIPTION.tier,
          isActive: DEV_SUBSCRIPTION.isActive,
          expirationDate: DEV_SUBSCRIPTION.expirationDate,
          productId: this.PRODUCT_IDS[DEV_SUBSCRIPTION.tier],
        };
      }

      const currentUid = getAuth().currentUser?.uid;
      const isCurrentUser = currentUid === userId;

      // RevenueCat only reflects the device’s logged-in user
      if (isCurrentUser) {
        try {
          const revenueCatStatus =
            await revenueCatService.getSubscriptionStatus(userId);
          if (revenueCatStatus) {
            return revenueCatStatus;
          }
        } catch (error) {
          console.warn(
            "RevenueCat not available, falling back to Firebase:",
            error
          );
        }
      }

      return await this.getSubscriptionFromFirestore(userId);
    } catch (error) {
      console.error("Failed to get current subscription:", error);
      return null;
    }
  }

  async restorePurchases(): Promise<void> {
    try {
      if (this.usesRevenueCatForStore()) {
        await revenueCatService.restorePurchases();
        const user = useUserStore.getState().user;
        if (user?.id) {
          await this.syncLocalSubscriptionFromRevenueCat(user.id);
        }
        return;
      }

      const purchases = await RNIap.getAvailablePurchases();

      // Process restored purchases
      if (purchases && purchases.length > 0) {
        const latestPurchase = purchases[purchases.length - 1];
        await this.verifyPurchase(latestPurchase);
      }
    } catch (error) {
      console.error("Failed to restore purchases:", error);
      throw error;
    }
  }

  async cancelSubscription(): Promise<void> {
    // On iOS, users need to cancel through Settings
    // We can provide instructions or deep link to subscription management
    if (Platform.OS === "ios") {
      // Open iOS subscription management
      // This would typically open the App Store subscription management page
      throw new Error(
        "Please cancel your subscription through iOS Settings > Apple ID > Subscriptions"
      );
    }
  }

  async endConnection(): Promise<void> {
    try {
      await RNIap.endConnection();
    } catch (error) {
      console.error("Failed to end IAP connection:", error);
    }
  }

  getStorageLimitForSubscription(tier: SubscriptionTier): number {
    return this.getStorageLimitForTier(tier);
  }

  isSubscriptionRequired(
    currentUsage: number,
    tier: SubscriptionTier
  ): boolean {
    const limit = this.getStorageLimitForTier(tier);
    return limit !== -1 && currentUsage >= limit;
  }
}

export const subscriptionService = new SubscriptionService();
