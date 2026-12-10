/**
 * Development Mode Configuration
 *
 * IMPORTANT: Keep DEV_MODE set to false in production!
 * This should only be enabled during local development.
 */

// Set this to true to bypass subscription requirements during local development
export const DEV_MODE = false;

// Configure which subscription tier to simulate in dev mode
export const DEV_SUBSCRIPTION_TIER: 'household' | 'unlimited' = 'unlimited';

// Dev mode subscription settings
export const DEV_SUBSCRIPTION = {
  isActive: true,
  tier: DEV_SUBSCRIPTION_TIER,
  storageLimit: DEV_SUBSCRIPTION_TIER === 'unlimited' ? -1 : 100, // -1 = unlimited
  petLimit: -1, // -1 = unlimited
  reminderLimit: -1, // -1 = unlimited
  expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
};

/**
 * Check if dev mode is enabled
 */
export const isDevMode = (): boolean => {
  return __DEV__ && DEV_MODE;
};
