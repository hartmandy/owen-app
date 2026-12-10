# Dev Mode - Subscription Bypass

This guide explains how to use the dev mode feature to bypass subscription requirements during development.

## Quick Start

Dev mode is **ENABLED by default** in the development environment. You can now skip the paywall and use the app immediately!

## Configuration

All dev mode settings are in: `src/config/devMode.ts`

### Enable/Disable Dev Mode

```typescript
export const DEV_MODE = true; // Set to false to test real subscription flow
```

### Choose Subscription Tier

```typescript
// Simulate either Individual or Shared plan
export const DEV_SUBSCRIPTION_TIER: 'household' | 'unlimited' = 'unlimited';
```

- `'household'` = Individual Plan ($0.99/month) - 100MB storage
- `'unlimited'` = Shared Plan ($4.99/month) - Unlimited storage

## Features

### 1. **Skip Paywall**
When dev mode is active, you'll see an orange banner at the top of the paywall screen with a "Skip to App" button.

### 2. **Simulated Subscription**
The app will behave as if you have an active subscription with the tier you specified:
- Full access to all features
- No storage limits (for unlimited tier)
- No need to make real purchases

### 3. **Testing Real Purchases**
If you want to test the actual purchase flow:
1. Set `DEV_MODE = false` in `src/config/devMode.ts`
2. Restart the app
3. The paywall will function normally

## What Dev Mode Bypasses

✅ **Subscription checks** - `getCurrentSubscription()` returns mock data
✅ **Access checks** - `hasAccess()` always returns true
✅ **Purchase flow** - Clicking subscribe buttons simulates successful purchase
✅ **Paywall blocking** - Skip button appears to bypass completely

## Console Logs

When dev mode is active, you'll see these logs:
- `🔧 DEV MODE: Returning dev subscription: unlimited`
- `🔧 DEV MODE: Granting access for user: [userId]`
- `🔧 DEV MODE: Simulating successful purchase for: [productId]`

## Important Notes

⚠️ **PRODUCTION SAFETY**: Dev mode only works when `__DEV__` is true (React Native development mode)
⚠️ **Git**: The `devMode.ts` file is tracked in git - remember to keep `DEV_MODE = true` for other developers
⚠️ **Testing**: Set `DEV_MODE = false` before submitting to App Store

## Example Usage

### Scenario 1: Testing with Unlimited Plan
```typescript
// src/config/devMode.ts
export const DEV_MODE = true;
export const DEV_SUBSCRIPTION_TIER: 'household' | 'unlimited' = 'unlimited';
```
Result: You'll have unlimited storage and can share with family members.

### Scenario 2: Testing with Individual Plan
```typescript
// src/config/devMode.ts
export const DEV_MODE = true;
export const DEV_SUBSCRIPTION_TIER: 'household' | 'unlimited' = 'household';
```
Result: You'll have 100MB storage limit and individual access.

### Scenario 3: Test Real Purchase Flow
```typescript
// src/config/devMode.ts
export const DEV_MODE = false;
```
Result: Dev mode disabled, real in-app purchases required.

## Files Modified

- `src/config/devMode.ts` - Configuration file
- `src/services/subscriptionService.ts` - Added dev mode bypass
- `src/services/subscriptionCodeService.ts` - Added dev mode access check
- `src/screens/subscription/PaywallScreen.tsx` - Added skip button UI

Enjoy faster development! 🚀
