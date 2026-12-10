import { Button } from "@/src/components/Button";
import { DEV_SUBSCRIPTION_TIER, isDevMode } from "@/src/config/devMode";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n from "@/src/i18n/i18n";
import { subscriptionCodeService } from "@/src/services/subscriptionCodeService";
import { useUserStore } from "@/src/store/useUserStore";
import { authService } from "@/src/services/authService";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import RevenueCatUI, { PAYWALL_RESULT } from "react-native-purchases-ui";

interface PaywallScreenProps {
  onAccessGranted: () => void;
}

export function PaywallScreen({ onAccessGranted }: PaywallScreenProps) {
  const { colors } = useSafeTheme();
  const user = useUserStore((state) => state.user);
  const pendingInviteCode = useUserStore((state) => state.pendingInviteCode);
  const setPendingInviteCode = useUserStore(
    (state) => state.setPendingInviteCode
  );
  const setPendingShareWelcomeOwnerName = useUserStore(
    (state) => state.setPendingShareWelcomeOwnerName
  );
  const [showCodeEntry, setShowCodeEntry] = useState(
    () => !!useUserStore.getState().pendingInviteCode
  );
  const [inviteCode, setInviteCode] = useState(
    () => useUserStore.getState().pendingInviteCode ?? ""
  );
  const [redeemingCode, setRedeemingCode] = useState(false);

  // If signup stored a code, show the entry form pre-filled (Navigator already tried once)
  useEffect(() => {
    if (pendingInviteCode) {
      setInviteCode(pendingInviteCode);
      setShowCodeEntry(true);
    }
  }, [pendingInviteCode]);

  const queueShareWelcome = async (userId: string) => {
    try {
      const owner = await subscriptionCodeService.getCodeOwner(userId);
      setPendingShareWelcomeOwnerName(owner?.name ?? null);
    } catch (error) {
      console.error("Failed to fetch code owner for welcome modal:", error);
      setPendingShareWelcomeOwnerName(null);
    }
  };

  const handlePurchase = async () => {
    try {
      // Present RevenueCat's pre-built paywall
      // This will show whichever offering is set as "Current" in RevenueCat Dashboard
      // or you can set the offering to "ofrng506d81ab0e" (unlimited) in the dashboard
      const paywallResult: PAYWALL_RESULT = await RevenueCatUI.presentPaywall();

      switch (paywallResult) {
        case PAYWALL_RESULT.PURCHASED:
        case PAYWALL_RESULT.RESTORED:
          Alert.alert(
            "Welcome to Owen!",
            "Your subscription is now active. Enjoy your plan!",
            [{ text: "Get Started", onPress: onAccessGranted }]
          );
          break;
        case PAYWALL_RESULT.NOT_PRESENTED:
          Alert.alert(
            "Error",
            "Unable to load subscription options. Please try again."
          );
          break;
        case PAYWALL_RESULT.ERROR:
          Alert.alert(
            "Error",
            "Something went wrong. Please try again."
          );
          break;
        case PAYWALL_RESULT.CANCELLED:
          // User cancelled, do nothing
          break;
      }
    } catch (error: any) {
      console.error("Paywall error:", error);
      Alert.alert(
        "Error",
        "Unable to display subscription options. Please try again."
      );
    }
  };

  const handleRedeemCode = async () => {
    if (!user?.id || !inviteCode.trim()) {
      Alert.alert("Error", "Please enter a valid invite code.");
      return;
    }

    try {
      setRedeemingCode(true);
      await subscriptionCodeService.redeemCode(inviteCode.trim(), user.id);

      setPendingInviteCode(null);
      await queueShareWelcome(user.id);
      onAccessGranted();
    } catch (error: any) {
      Alert.alert(
        "Invalid Code",
        error.message || "Please check your code and try again."
      );
    } finally {
      setRedeemingCode(false);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    safeArea: {
      flex: 1,
    },
    scrollContent: {
      paddingVertical: 24,
    },
    header: {
      paddingHorizontal: 24,
      marginBottom: 32,
      alignItems: "center",
    },
    logo: {
      fontSize: 48,
      marginBottom: 16,
    },
    title: {
      ...typography.styles.h2,
      color: colors.text,
      textAlign: "center",
      marginBottom: 8,
    },
    subtitle: {
      ...typography.styles.body,
      color: colors.secondary,
      textAlign: "center",
    },
    section: {
      marginBottom: 24,
      paddingHorizontal: 24,
    },
    devBanner: {
      backgroundColor: colors.accent,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
    },
    devTitle: {
      ...typography.styles.h4,
      color: colors.textOnAccent,
      marginBottom: 8,
      textAlign: "center",
    },
    devText: {
      ...typography.styles.bodySmall,
      color: colors.textOnAccent,
      textAlign: "center",
      marginBottom: 12,
    },
    subscribeButton: {
      marginBottom: 16,
    },
    orText: {
      ...typography.styles.body,
      color: colors.secondary,
      textAlign: "center",
      marginVertical: 16,
    },
    codeSection: {
      marginTop: 16,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
    },
    codeButton: {
      marginBottom: 16,
    },
    codeButtonText: {
      ...typography.styles.body,
      color: colors.accent,
      textDecorationLine: "underline",
    },
    codeInputContainer: {
      marginTop: 16,
    },
    codeLabel: {
      ...typography.styles.body,
      color: colors.text,
      marginBottom: 8,
    },
    codeInput: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.borderLight,
      borderRadius: 8,
      padding: 12,
      ...typography.styles.body,
      color: colors.text,
      marginBottom: 12,
      textAlign: "center",
      textTransform: "uppercase",
    },
    redeemButton: {
      marginTop: 8,
    },
    cancelCodeButton: {
      marginTop: 8,
    },
    signOutButton: {
      marginTop: 12,
    },
  });

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logo}>🐾</Text>
            <Text style={styles.title}>{I18n.t("auth.welcome")}</Text>
            <Text style={styles.subtitle}>{I18n.t("auth.tagline")}</Text>
          </View>

          {/* Dev Mode Indicator & Skip Button */}
          {isDevMode() && (
            <View style={styles.section}>
              <View style={styles.devBanner}>
                <Text style={styles.devTitle}>
                  🔧 {I18n.t("devMode.active")}
                </Text>
                <Text style={styles.devText}>
                  {I18n.t("devMode.simulating", {
                    plan:
                      DEV_SUBSCRIPTION_TIER === "household"
                        ? I18n.t("devMode.individualPlan")
                        : I18n.t("devMode.sharedPlan"),
                  })}
                </Text>
                <Button
                  title={I18n.t("devMode.skipToApp")}
                  onPress={onAccessGranted}
                  variant="secondary"
                />
              </View>
            </View>
          )}

          {/* Primary Actions Section */}
          <View style={styles.section}>
            {!showCodeEntry ? (
              <>
                {/* Primary CTA: Subscribe */}
                <Button
                  title={I18n.t("paywall.chooseYourPlan")}
                  onPress={handlePurchase}
                  style={styles.subscribeButton}
                />

                {/* Secondary CTA: Invite Code */}
                <Text style={styles.orText}>or</Text>
                <Button
                  title={I18n.t("paywall.haveInviteCode")}
                  onPress={() => setShowCodeEntry(true)}
                  variant="secondary"
                  style={styles.codeButton}
                />
              </>
            ) : (
              // Invite Code Entry Form
              <View style={styles.codeInputContainer}>
                <Text style={styles.codeLabel}>
                  {I18n.t("paywall.enterInviteCode")}
                </Text>
                <TextInput
                  style={styles.codeInput}
                  value={inviteCode}
                  onChangeText={setInviteCode}
                  placeholder="PAWSHARE-XXXXXX"
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={15}
                />
                <Button
                  title={I18n.t("paywall.redeemCode")}
                  onPress={handleRedeemCode}
                  loading={redeemingCode}
                  style={styles.redeemButton}
                />
                <Button
                  title={I18n.t("common.back")}
                  onPress={() => {
                    setShowCodeEntry(false);
                    setInviteCode("");
                  }}
                  variant="secondary"
                  style={styles.cancelCodeButton}
                />
              </View>
            )}

            {/* Sign Out Button */}
            <Button
              title="Sign Out"
              onPress={async () => {
                Alert.alert(
                  "Sign Out",
                  "Are you sure you want to sign out? You can sign back in or create a new account.",
                  [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Sign Out",
                      style: "destructive",
                      onPress: async () => {
                        await authService.signOut();
                      },
                    },
                  ]
                );
              }}
              variant="secondary"
              style={styles.signOutButton}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
