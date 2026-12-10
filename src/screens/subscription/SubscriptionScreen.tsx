import { Button } from "@/src/components/Button";
import { PawLoadingIndicator } from "@/src/components/PawLoadingIndicator";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n from "@/src/i18n/i18n";
import { legalLinksService } from "@/src/services/legalLinksService";
import { subscriptionCodeService } from "@/src/services/subscriptionCodeService";
import {
  SubscriptionProduct,
  subscriptionService,
  SubscriptionStatus,
} from "@/src/services/subscriptionService";
import { userLimitsService } from "@/src/services/userLimitsService";
import { useUserStore } from "@/src/store/useUserStore";
import { SubscriptionCode, User } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface SubscriptionScreenProps {
  navigation: any;
}

export function SubscriptionScreen({ navigation }: SubscriptionScreenProps) {
  const { colors } = useSafeTheme();
  const user = useUserStore((state) => state.user);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [products, setProducts] = useState<SubscriptionProduct[]>([]);
  const [currentSubscription, setCurrentSubscription] =
    useState<SubscriptionStatus | null>(null);
  const [usageSummary, setUsageSummary] = useState<any>(null);
  const [inviteCode, setInviteCode] = useState<SubscriptionCode | null>(null);
  const [linkedUser, setLinkedUser] = useState<User | null>(null);
  const [codeOwner, setCodeOwner] = useState<User | null>(null);
  const [generatingCode, setGeneratingCode] = useState(false);

  const loadData = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const [productsData, subscriptionData, usage, code, linked, owner] =
        await Promise.all([
          subscriptionService.getProducts(),
          subscriptionService.getCurrentSubscription(user.id),
          userLimitsService.getUserUsageSummary(user.id),
          subscriptionCodeService.getCodeForUser(user.id),
          subscriptionCodeService.getLinkedUser(user.id),
          subscriptionCodeService.getCodeOwner(user.id),
        ]);

      setProducts(productsData);
      setCurrentSubscription(subscriptionData);
      setUsageSummary(usage);
      setInviteCode(code);
      setLinkedUser(linked);
      setCodeOwner(owner);
    } catch (error) {
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("subscription.failedToLoadData")
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePurchase = async (product: SubscriptionProduct) => {
    if (!user?.id) return;

    try {
      setPurchasing(product.productId);
      const success = await subscriptionService.purchaseSubscription(
        product.productId
      );

      if (success) {
        Alert.alert(
          I18n.t("subscription.purchaseSuccess"),
          I18n.t("subscription.thankYou"),
          [{ text: I18n.t("common.ok"), onPress: () => loadData() }]
        );
      }
    } catch (error: any) {
      Alert.alert(
        I18n.t("subscription.purchaseFailed"),
        error.message || I18n.t("subscription.purchaseError")
      );
    } finally {
      setPurchasing(null);
    }
  };

  const handleRestore = async () => {
    try {
      setLoading(true);
      await subscriptionService.restorePurchases();
      await loadData();
      Alert.alert(
        I18n.t("subscription.restoreSuccess"),
        I18n.t("subscription.purchasesRestored")
      );
    } catch (error: any) {
      Alert.alert(
        I18n.t("subscription.restoreFailed"),
        error.message || I18n.t("subscription.restoreError")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCode = async () => {
    if (!user?.id) return;

    try {
      setGeneratingCode(true);
      const code = await subscriptionCodeService.generateCodeForUser(user.id);
      setInviteCode(code);
      Alert.alert(
        "Invite Code Generated",
        `Share this code with your family member:\n\n${code.code}`,
        [{ text: "OK" }]
      );
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message ||
          "Unable to generate invite code. Make sure you have an active Shared subscription."
      );
    } finally {
      setGeneratingCode(false);
    }
  };

  const handleCopyCode = async () => {
    if (!inviteCode) return;
    await Clipboard.setStringAsync(inviteCode.code);
    Alert.alert(
      I18n.t("common.success"),
      I18n.t("subscription.sharing.codeCopied")
    );
  };

  const handleUnlinkUser = async () => {
    if (!user?.id || !linkedUser) return;

    Alert.alert(
      "Remove Linked User",
      `Are you sure you want to remove ${linkedUser.name} from your subscription? They will lose access immediately.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              await subscriptionCodeService.unlinkUser(user.id);
              await loadData();
              Alert.alert("Success", "Linked user has been removed.");
            } catch (error: any) {
              Alert.alert(
                "Error",
                error.message || "Unable to remove linked user."
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleLinkPress = async (type: "privacy" | "terms") => {
    try {
      const url =
        type === "privacy"
          ? legalLinksService.getPrivacyPolicyUrl()
          : legalLinksService.getTermsOfUseUrl();

      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(I18n.t("common.error"), I18n.t("paywall.linkError"));
      }
    } catch (error) {
      Alert.alert(I18n.t("common.error"), I18n.t("paywall.linkError"));
    }
  };


  const formatStorageLimit = (limitMB: number): string => {
    if (limitMB === -1) return I18n.t("subscription.unlimited");
    if (limitMB >= 1000) return `${limitMB / 1000}GB`;
    return `${limitMB}MB`;
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    safeArea: {
      flex: 1,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    headerTitle: {
      ...typography.styles.h4,
      color: colors.text,
    },
    scrollContent: {
      paddingVertical: 24,
    },
    section: {
      marginBottom: 32,
      paddingHorizontal: 24,
    },
    sectionTitle: {
      ...typography.styles.h3,
      color: colors.text,
      marginBottom: 16,
    },
    currentPlanCard: {
      backgroundColor: colors.backgroundSecondary,
      borderRadius: 12,
      padding: 20,
      marginBottom: 24,
    },
    currentPlanHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },
    currentPlanIcon: {
      marginRight: 12,
    },
    currentPlanTitle: {
      ...typography.styles.h4,
      color: colors.text,
    },
    currentPlanStatus: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      marginBottom: 16,
    },
    usageRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8,
    },
    usageLabel: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    usageValue: {
      ...typography.styles.bodySmall,
      color: colors.text,
      fontFamily: typography.body.semiBold,
    },
    productCard: {
      backgroundColor: colors.backgroundSecondary,
      borderRadius: 12,
      padding: 20,
      marginBottom: 16,
      borderWidth: 2,
      borderColor: "transparent",
    },
    popularCard: {
      borderColor: colors.accent,
    },
    popularBadge: {
      position: "absolute",
      top: -10,
      right: 20,
      backgroundColor: colors.accent,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
    },
    popularText: {
      ...typography.styles.caption,
      color: colors.black,
      fontFamily: typography.body.semiBold,
    },
    productHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },
    productIcon: {
      marginRight: 12,
    },
    productTitle: {
      ...typography.styles.h4,
      color: colors.text,
    },
    productPrice: {
      ...typography.styles.h3,
      color: colors.primary,
      marginBottom: 8,
    },
    productDescription: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      marginBottom: 16,
    },
    featureList: {
      marginBottom: 20,
    },
    featureItem: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 8,
    },
    featureIcon: {
      marginRight: 8,
    },
    featureText: {
      ...typography.styles.bodySmall,
      color: colors.text,
      flex: 1,
    },
    purchaseButton: {
      marginTop: 8,
    },
    currentBadge: {
      backgroundColor: colors.success + "20",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      alignSelf: "flex-start",
    },
    currentBadgeText: {
      ...typography.styles.caption,
      color: colors.success,
      fontFamily: typography.body.semiBold,
    },
    restoreButton: {
      marginTop: 16,
    },
    termsSection: {
      marginTop: 8,
      paddingHorizontal: 24,
      paddingVertical: 24,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
      backgroundColor: colors.backgroundSecondary,
      marginHorizontal: 0,
    },
    termsTitle: {
      ...typography.styles.h4,
      color: colors.text,
      marginBottom: 12,
      textAlign: "center",
      fontSize: 16,
    },
    termsText: {
      ...typography.styles.bodySmall,
      color: colors.textSecondary,
      lineHeight: 20,
      marginBottom: 16,
      textAlign: "center",
    },
    linksContainer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
    },
    linkButton: {
      paddingVertical: 4,
      paddingHorizontal: 8,
    },
    linkText: {
      ...typography.styles.bodySmall,
      color: colors.text,
      textDecorationLine: "underline",
    },
    linkSeparator: {
      ...typography.styles.bodySmall,
      color: colors.textSecondary,
    },
    codeDisplay: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.background,
      borderRadius: 8,
      padding: 16,
      marginTop: 12,
      borderWidth: 1,
      borderColor: colors.borderLight,
    },
    codeText: {
      ...typography.styles.h4,
      color: colors.text,
      letterSpacing: 2,
    },
    linkedUserLabel: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      marginTop: 16,
      marginBottom: 8,
    },
    linkedUserCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.background,
      borderRadius: 8,
      padding: 12,
      borderWidth: 1,
      borderColor: colors.borderLight,
    },
    linkedUserName: {
      ...typography.styles.body,
      color: colors.text,
      fontFamily: typography.body.semiBold,
      marginBottom: 4,
    },
    linkedUserEmail: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
  });

  if (loading) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View
            style={[
              styles.container,
              { justifyContent: "center", alignItems: "center" },
            ]}
          >
            <PawLoadingIndicator size="large" />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation?.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{I18n.t("subscription.title")}</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Current Plan */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {I18n.t("subscription.currentPlan")}
            </Text>
            <View style={styles.currentPlanCard}>
              <View style={styles.currentPlanHeader}>
                <Text style={styles.currentPlanTitle}>
                  {currentSubscription?.tier === "unlimited"
                    ? I18n.t("subscription.sharedPlan")
                    : currentSubscription?.tier === "household"
                    ? I18n.t("subscription.individualPlan")
                    : I18n.t(
                        `subscription.tiers.${
                          currentSubscription?.tier || "household"
                        }`
                      )}
                </Text>
              </View>

              <Text style={styles.currentPlanStatus}>
                {currentSubscription?.isActive
                  ? I18n.t("subscription.activeUntil", {
                      date: currentSubscription.expirationDate?.toLocaleDateString(),
                    })
                  : I18n.t("subscription.inactive")}
              </Text>

              {usageSummary && (
                <>
                  <View style={styles.usageRow}>
                    <Text style={styles.usageLabel}>
                      {I18n.t("subscription.storage")}
                    </Text>
                    <Text style={styles.usageValue}>
                      {usageSummary.storage.isUnlimited
                        ? I18n.t("subscription.unlimited")
                        : `${
                            usageSummary.storage.current
                          }MB / ${formatStorageLimit(
                            usageSummary.storage.max
                          )}`}
                    </Text>
                  </View>
                  <View style={styles.usageRow}>
                    <Text style={styles.usageLabel}>
                      {I18n.t("subscription.pets")}
                    </Text>
                    <Text style={styles.usageValue}>
                      {usageSummary.pets.current} / {usageSummary.pets.max}
                    </Text>
                  </View>
                  <View style={styles.usageRow}>
                    <Text style={styles.usageLabel}>
                      {I18n.t("subscription.reminders")}
                    </Text>
                    <Text style={styles.usageValue}>
                      {usageSummary.reminders.current} /{" "}
                      {usageSummary.reminders.max}
                    </Text>
                  </View>
                </>
              )}
            </View>
          </View>

          {/* Linked Subscription Info (if user is secondary) */}
          {codeOwner && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Linked Subscription</Text>
              <View style={styles.currentPlanCard}>
                <View style={styles.currentPlanHeader}>
                  <View style={styles.currentPlanIcon}>
                    <Ionicons name="link" size={24} color={colors.accent} />
                  </View>
                  <Text style={styles.currentPlanTitle}>Shared Access</Text>
                </View>
                <Text style={styles.currentPlanStatus}>
                  You're linked to {codeOwner.name}'s subscription
                </Text>
                <Text style={[styles.usageLabel, { marginTop: 8 }]}>
                  You have full access as long as their subscription is active.
                </Text>
              </View>
            </View>
          )}

          {/* Invite Code Management (for unlimited tier PRIMARY users only) */}
          {currentSubscription?.tier === "unlimited" &&
            currentSubscription?.isActive &&
            !user?.linkedSubscriptionCodeId && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Share with Family</Text>
                <View style={styles.currentPlanCard}>
                  {!inviteCode || inviteCode.revokedAt ? (
                    <>
                      <Text style={styles.usageLabel}>
                        Your Shared Plan allows you to invite 1 family member to
                        access Owen for free. You'll both be able to view and
                        manage your pets' information together.
                      </Text>
                      <Button
                        title="Generate Invite Code"
                        onPress={handleGenerateCode}
                        loading={generatingCode}
                        style={{ marginTop: 16 }}
                      />
                    </>
                  ) : (
                    <>
                      <View style={styles.currentPlanHeader}>
                        <View style={styles.currentPlanIcon}>
                          <Ionicons
                            name="ticket"
                            size={24}
                            color={colors.accent}
                          />
                        </View>
                        <Text style={styles.currentPlanTitle}>
                          Your Invite Code
                        </Text>
                      </View>
                      <View style={styles.codeDisplay}>
                        <Text style={styles.codeText}>{inviteCode.code}</Text>
                        <TouchableOpacity onPress={handleCopyCode}>
                          <Ionicons
                            name="copy-outline"
                            size={20}
                            color={colors.accent}
                          />
                        </TouchableOpacity>
                      </View>

                      {linkedUser ? (
                        <>
                          <Text style={styles.linkedUserLabel}>
                            Shared with:
                          </Text>
                          <View style={styles.linkedUserCard}>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.linkedUserName}>
                                {linkedUser.name}
                              </Text>
                              <Text style={styles.linkedUserEmail}>
                                {linkedUser.email}
                              </Text>
                            </View>
                            <TouchableOpacity onPress={handleUnlinkUser}>
                              <Ionicons
                                name="close-circle"
                                size={24}
                                color={colors.error}
                              />
                            </TouchableOpacity>
                          </View>
                        </>
                      ) : (
                        <Text style={[styles.usageLabel, { marginTop: 12 }]}>
                          Share this code with your family member. Once they
                          redeem it, you'll both have full access to view and
                          manage pet information together.
                        </Text>
                      )}
                    </>
                  )}
                </View>
              </View>
            )}

          {/* Available Plans */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {I18n.t("subscription.availablePlans")}
            </Text>

            {products.map((product) => {
              const isPopular = product.tier === "household";
              const isCurrent =
                currentSubscription?.tier === product.tier &&
                currentSubscription?.isActive;

              return (
                <View
                  key={product.productId}
                  style={[styles.productCard, isPopular && styles.popularCard]}
                >
                  {isPopular && (
                    <View style={styles.popularBadge}>
                      <Text style={styles.popularText}>
                        {I18n.t("subscription.popular")}
                      </Text>
                    </View>
                  )}

                  <View style={styles.productHeader}>
                    <Text style={styles.productTitle}>
                      {product.tier === "unlimited"
                        ? I18n.t("subscription.sharedPlan")
                        : product.tier === "household"
                        ? I18n.t("subscription.individualPlan")
                        : I18n.t(`subscription.tiers.${product.tier}`)}
                    </Text>
                  </View>

                  <Text style={styles.productPrice}>{product.price}/month</Text>
                  <Text style={styles.productDescription}>
                    {product.tier === "unlimited"
                      ? "Perfect for families. Share full access with one family member and manage pets together."
                      : product.tier === "household"
                      ? "Perfect for individual pet owners. 100MB storage for photos and documents."
                      : product.description}
                  </Text>

                  <View style={styles.featureList}>
                    <View style={styles.featureItem}>
                      <Ionicons
                        name="checkmark"
                        size={16}
                        color={colors.accent}
                        style={styles.featureIcon}
                      />
                      <Text style={styles.featureText}>
                        {I18n.t("subscription.features.storage", {
                          limit: formatStorageLimit(product.storageLimit),
                        })}
                      </Text>
                    </View>
                    <View style={styles.featureItem}>
                      <Ionicons
                        name="checkmark"
                        size={16}
                        color={colors.accent}
                        style={styles.featureIcon}
                      />
                      <Text style={styles.featureText}>
                        {I18n.t("subscription.features.unlimitedPets")}
                      </Text>
                    </View>
                    <View style={styles.featureItem}>
                      <Ionicons
                        name="checkmark"
                        size={16}
                        color={colors.accent}
                        style={styles.featureIcon}
                      />
                      <Text style={styles.featureText}>
                        {I18n.t("subscription.features.unlimitedReminders")}
                      </Text>
                    </View>
                    {product.tier === "unlimited" && (
                      <>
                        <View style={styles.featureItem}>
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color={colors.accent}
                            style={styles.featureIcon}
                          />
                          <Text style={styles.featureText}>
                            Share with 1 family member
                          </Text>
                        </View>
                        <View style={styles.featureItem}>
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color={colors.accent}
                            style={styles.featureIcon}
                          />
                          <Text style={styles.featureText}>
                            Both users can view and manage pet details
                          </Text>
                        </View>
                      </>
                    )}
                  </View>

                  {isCurrent ? (
                    <View style={styles.currentBadge}>
                      <Text style={styles.currentBadgeText}>
                        {I18n.t("subscription.currentPlan")}
                      </Text>
                    </View>
                  ) : (
                    <Button
                      title={I18n.t("subscription.subscribe")}
                      onPress={() => handlePurchase(product)}
                      loading={purchasing === product.productId}
                      style={styles.purchaseButton}
                    />
                  )}
                </View>
              );
            })}
          </View>

          {/* Restore Button */}
          <View style={styles.section}>
            <Button
              title={I18n.t("subscription.restorePurchases")}
              onPress={handleRestore}
              variant="secondary"
              style={styles.restoreButton}
            />
          </View>

          {/* Subscription Terms - Required by App Store */}
          <View style={styles.termsSection}>
            <Text style={styles.termsTitle}>
              {I18n.t("paywall.subscriptionTerms")}
            </Text>
            <Text style={styles.termsText}>
              {I18n.t("paywall.subscriptionDetails")}
            </Text>
            <View style={styles.linksContainer}>
              <TouchableOpacity
                onPress={() => handleLinkPress("privacy")}
                style={styles.linkButton}
              >
                <Text style={styles.linkText}>
                  {I18n.t("paywall.privacyPolicy")}
                </Text>
              </TouchableOpacity>
              <Text style={styles.linkSeparator}> • </Text>
              <TouchableOpacity
                onPress={() => handleLinkPress("terms")}
                style={styles.linkButton}
              >
                <Text style={styles.linkText}>
                  {I18n.t("paywall.termsOfUse")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
