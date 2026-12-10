import React, { useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus, View } from "react-native";
import { PawLoadingIndicator } from "../components/PawLoadingIndicator";
import { PaywallModal } from "../components/PaywallModal";
import { SharedAccessWelcomeModal } from "../components/SharedAccessWelcomeModal";
import { useSafeTheme } from "../contexts/SafeThemeContext";
import { useSubscriptionCheck } from "../hooks/useSubscriptionCheck";
import { PaywallScreen } from "../screens/subscription/PaywallScreen";
import { dataService } from "../services/dataService";
import { languagePreferenceService } from "../services/languagePreferenceService";
import { reminderCleanupService } from "../services/reminderCleanupService";
import { ReminderMigrationService } from "../services/reminderMigrationService";
import { subscriptionCodeService } from "../services/subscriptionCodeService";
import { subscriptionService } from "../services/subscriptionService";
import { useUserStore } from "../store/useUserStore";
import { MainTabsNavigator } from "./MainTabsNavigator";

export function AuthenticatedNavigator() {
  const { colors } = useSafeTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [showPaywall, setShowPaywall] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);
  const user = useUserStore((state) => state.user);
  const setUser = useUserStore((state) => state.setUser);
  const pendingShareWelcomeOwnerName = useUserStore(
    (state) => state.pendingShareWelcomeOwnerName
  );
  const setPendingShareWelcomeOwnerName = useUserStore(
    (state) => state.setPendingShareWelcomeOwnerName
  );
  const { hasActiveSubscription, isExpired } = useSubscriptionCheck();

  useEffect(() => {
    const loadUserData = async () => {
      if (!user?.id) {
        setIsLoading(false);
        return;
      }

      try {
        // Initialize subscription service
        await subscriptionService.initialize();

        // Check if user has a pending invite code to redeem
        const pendingInviteCode = useUserStore.getState().pendingInviteCode;
        if (pendingInviteCode) {
          try {
            await subscriptionCodeService.redeemCode(pendingInviteCode, user.id);

            // Clear only after successful redemption
            useUserStore.getState().setPendingInviteCode(null);

            // Refresh user data to get the linkedSubscriptionCodeId
            const updatedUser = await dataService.getUser(user.id);
            if (updatedUser) {
              setUser(updatedUser);

              // Refresh data service listeners to load shared pets from code owner
              dataService.setCurrentUser(updatedUser.id);
            }

            // Queue welcome modal — show owner's name on next app render
            try {
              const owner = await subscriptionCodeService.getCodeOwner(user.id);
              setPendingShareWelcomeOwnerName(owner?.name ?? null);
            } catch (welcomeError) {
              console.error(
                "Failed to fetch code owner for welcome modal:",
                welcomeError
              );
              setPendingShareWelcomeOwnerName(null);
            }
          } catch (error: any) {
            console.error('❌ CRITICAL: Failed to auto-redeem invite code:', error);
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);
            // Don't block the flow - let them see the paywall to redeem manually
            // But they'll see the error in logs
          }
        } else {
          console.log('ℹ️ No pending invite code found');
        }

        // Check if user has access (legacy, subscription, or linked)
        const userHasAccess = await subscriptionCodeService.hasAccess(user.id);
        setHasAccess(userHasAccess);

        // Only load data if user has access
        if (userHasAccess) {
          await languagePreferenceService.applyCurrentUserLanguagePreference();

          // Note: Pets are loaded automatically by dataService.subscribeToData()
          setTimeout(async () => {
            await ReminderMigrationService.migrateReminderPetIds();

            // Clean up old completed reminders (30+ days old)
            try {
              await reminderCleanupService.cleanupForUser(user.id);
            } catch (error) {
              console.error('Failed to cleanup old reminders:', error);
            }
          }, 2000);
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [user?.id]); // Only re-run when user ID changes

  // Show paywall if subscription is expired
  useEffect(() => {
    if (!isLoading && isExpired) {
      setShowPaywall(true);
    }
  }, [isLoading, isExpired]);

  // Re-check access when the app returns to foreground. Catches cases like
  // the owner cancelling their subscription or unlinking the secondary user
  // while the app was backgrounded.
  const appState = useRef(AppState.currentState);
  useEffect(() => {
    if (!user?.id) return;

    const handleAppStateChange = async (nextState: AppStateStatus) => {
      const wasBackground = appState.current.match(/inactive|background/);
      appState.current = nextState;
      if (!wasBackground || nextState !== "active") return;

      try {
        const stillHasAccess = await subscriptionCodeService.hasAccess(user.id);
        if (!stillHasAccess) {
          setHasAccess(false);
          setShowPaywall(false);
        }
      } catch (error) {
        console.error("Foreground access re-check failed:", error);
      }
    };

    const sub = AppState.addEventListener("change", handleAppStateChange);
    return () => sub.remove();
  }, [user?.id]);

  const handleAccessGranted = async () => {
    // If no user yet, just grant access and let the auth flow handle it
    if (!user?.id) {
      setHasAccess(true);
      setShowPaywall(false);
      return;
    }

    // Refresh user data and check access again
    const updatedUser = await dataService.getUser(user.id);
    if (updatedUser) {
      setUser(updatedUser);
    }

    const userHasAccess = await subscriptionCodeService.hasAccess(user.id);
    setHasAccess(userHasAccess);

    if (userHasAccess) {
      // Load user data now that they have access
      await languagePreferenceService.applyCurrentUserLanguagePreference();
      setTimeout(async () => {
        await ReminderMigrationService.migrateReminderPetIds();
      }, 2000);
    }
    setShowPaywall(false);
  };

  const handleUpgradeSuccess = async () => {
    await handleAccessGranted();
  };

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <PawLoadingIndicator size="large" />
      </View>
    );
  }

  // Show paywall for new users without access
  if (!hasAccess) {
    return <PaywallScreen onAccessGranted={handleAccessGranted} />;
  }

  return (
    <>
      <MainTabsNavigator />
      <PaywallModal
        visible={showPaywall}
        onClose={() => setShowPaywall(false)}
        onUpgradeSuccess={handleUpgradeSuccess}
        limitType="expired"
        previousTier={user?.subscription?.tier || 'household'}
      />
      <SharedAccessWelcomeModal
        visible={pendingShareWelcomeOwnerName !== null}
        ownerName={pendingShareWelcomeOwnerName}
        onClose={() => setPendingShareWelcomeOwnerName(null)}
      />
    </>
  );
}
