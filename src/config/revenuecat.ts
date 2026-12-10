import { Platform } from 'react-native';
import {
  REVENUE_CAT_API_KEY,
  REVENUE_CAT_API_KEY_ANDROID,
  REVENUE_CAT_OFFERING_ID_BOTH,
  REVENUE_CAT_OFFERING_ID_HOUSEHOLD,
  REVENUE_CAT_OFFERING_ID_UNLIMITED,
} from '@env';

function stripQuotes(value: string | undefined): string {
  if (!value) return '';
  return value.replace(/^["']|["']$/g, '').trim();
}

const iosApiKey = stripQuotes(REVENUE_CAT_API_KEY);
const androidApiKey = stripQuotes(REVENUE_CAT_API_KEY_ANDROID);

export const REVENUECAT_CONFIG = {
  // API Keys from RevenueCat Dashboard (see .env)
  apiKey: Platform.select({
    ios: iosApiKey,
    android: androidApiKey,
  }) as string,

  // Product identifiers — must match App Store Connect, Google Play, and RevenueCat
  products: {
    household: '001',
    unlimited: '002',
  },

  // Offering identifiers from RevenueCat Dashboard (optional — Paywall UI uses "Current" offering)
  offerings: {
    household: stripQuotes(REVENUE_CAT_OFFERING_ID_HOUSEHOLD),
    unlimited: stripQuotes(REVENUE_CAT_OFFERING_ID_UNLIMITED),
    both: stripQuotes(REVENUE_CAT_OFFERING_ID_BOTH),
  },

  // Entitlement identifier - configure in RevenueCat dashboard
  entitlementIdentifier: 'premium',
};

export function assertRevenueCatApiKeyConfigured(): void {
  if (!REVENUECAT_CONFIG.apiKey) {
    const keyName =
      Platform.OS === 'ios'
        ? 'REVENUE_CAT_API_KEY'
        : 'REVENUE_CAT_API_KEY_ANDROID';
    throw new Error(
      `Missing ${keyName}. Add your RevenueCat public API key from the dashboard.`
    );
  }
}
