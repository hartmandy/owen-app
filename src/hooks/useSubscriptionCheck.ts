import { useEffect, useState } from 'react';
import { subscriptionCodeService } from '../services/subscriptionCodeService';
import { subscriptionService, SubscriptionStatus } from '../services/subscriptionService';
import { useUserStore } from '../store/useUserStore';

type Tier = 'household' | 'unlimited';

function evaluateSubscription(subscription: SubscriptionStatus | null | undefined): {
  hasActive: boolean;
  tier: Tier;
} {
  if (!subscription) {
    return { hasActive: false, tier: 'household' };
  }

  const isActive = subscription.isActive;
  // For unlimited tier (002), trust the isActive flag only — Apple subs are
  // managed server-side and TestFlight has short expiration times.
  const isUnlimitedTier =
    subscription.tier === 'unlimited' || subscription.productId === '002';

  let hasActive = isActive;
  if (!isUnlimitedTier) {
    const isNotExpired =
      !subscription.expirationDate ||
      new Date(subscription.expirationDate) > new Date();
    hasActive = isActive && isNotExpired;
  }

  // Handle legacy 'free' tier by converting to 'household'
  const tier =
    (subscription.tier as any) === 'free' ? 'household' : subscription.tier;
  return { hasActive, tier: hasActive ? tier : 'household' };
}

export function useSubscriptionCheck() {
  const user = useUserStore((state) => state.user);
  const [hasActiveSubscription, setHasActiveSubscription] = useState(true);
  const [subscriptionTier, setSubscriptionTier] = useState<Tier>('household');

  useEffect(() => {
    let cancelled = false;

    const evaluate = async () => {
      // Linked secondary user: validity depends on the owner's subscription,
      // not their own (they didn't pay). Fall back to own subscription if the
      // owner can't be resolved.
      if (user?.linkedSubscriptionCodeId && user.id) {
        try {
          const owner = await subscriptionCodeService.getCodeOwner(user.id);
          if (owner) {
            const ownerSub = await subscriptionService.getCurrentSubscription(
              owner.id
            );
            if (cancelled) return;
            const { hasActive, tier } = evaluateSubscription(ownerSub);
            setHasActiveSubscription(hasActive);
            setSubscriptionTier(tier);
            return;
          }
        } catch (error) {
          console.error(
            'Failed to evaluate owner subscription for linked user:',
            error
          );
          // Fall through to own subscription as a fallback
        }
      }

      if (cancelled) return;
      const { hasActive, tier } = evaluateSubscription(user?.subscription);
      setHasActiveSubscription(hasActive);
      setSubscriptionTier(tier);
    };

    evaluate();

    return () => {
      cancelled = true;
    };
  }, [user?.id, user?.linkedSubscriptionCodeId, user?.subscription]);

  const requiresSubscription = (
    _action: 'addPet' | 'addReminder' | 'accessPremium' = 'accessPremium'
  ): boolean => {
    return !hasActiveSubscription;
  };

  return {
    hasActiveSubscription,
    subscriptionTier,
    requiresSubscription,
    isExpired:
      !hasActiveSubscription &&
      (!!user?.subscription || !!user?.linkedSubscriptionCodeId),
  };
}
