import { Button } from "@/src/components/Button";
import { PawLoadingIndicator } from "@/src/components/PawLoadingIndicator";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n from "@/src/i18n/i18n";
import { subscriptionService, SubscriptionProduct, SubscriptionTier } from "@/src/services/subscriptionService";
import { legalLinksService } from "@/src/services/legalLinksService";
import { useUserStore } from "@/src/store/useUserStore";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface PaywallModalProps {
  visible: boolean;
  onClose: () => void;
  onUpgradeSuccess?: () => void;
  limitType: 'storage' | 'pets' | 'reminders' | 'vetRecords' | 'expired';
  suggestedTier?: SubscriptionTier;
  currentUsage?: string;
  maxLimit?: string;
  previousTier?: SubscriptionTier;
}

export function PaywallModal({
  visible,
  onClose,
  onUpgradeSuccess,
  limitType,
  suggestedTier = 'household',
  currentUsage,
  maxLimit,
  previousTier,
}: PaywallModalProps) {
  const { colors } = useSafeTheme();
  const user = useUserStore((state) => state.user);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [products, setProducts] = useState<SubscriptionProduct[]>([]);

  useEffect(() => {
    if (visible) {
      loadProducts();
    }
  }, [visible]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productsData = await subscriptionService.getProducts();
      setProducts(productsData);
    } catch (error) {
      console.error('❌ Failed to load products:', error);
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("subscription.failedToLoadProducts")
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (product: SubscriptionProduct) => {
    if (!user?.id) return;

    try {
      setPurchasing(product.productId);
      const success = await subscriptionService.purchaseSubscription(product.productId);

      if (success) {
        Alert.alert(
          I18n.t("subscription.purchaseSuccess"),
          I18n.t("subscription.thankYou"),
          [
            {
              text: I18n.t("common.ok"),
              onPress: () => {
                onUpgradeSuccess?.();
                onClose();
              },
            },
          ]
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

  const getLimitMessage = (): string => {
    switch (limitType) {
      case 'storage':
        return I18n.t("paywall.storage.message", { current: currentUsage, max: maxLimit });
      case 'pets':
        return I18n.t("paywall.pets.message", { current: currentUsage, max: maxLimit });
      case 'reminders':
        return I18n.t("paywall.reminders.message", { current: currentUsage, max: maxLimit });
      case 'vetRecords':
        return I18n.t("paywall.vetRecords.message", { current: currentUsage, max: maxLimit });
      case 'expired':
        return I18n.t("paywall.expired.message");
      default:
        return I18n.t("paywall.generic.message");
    }
  };

  const getLimitIcon = (): string => {
    switch (limitType) {
      case 'storage':
        return 'cloud-upload-outline';
      case 'pets':
        return 'paw';
      case 'reminders':
        return 'notifications-outline';
      case 'vetRecords':
        return 'document-text-outline';
      case 'expired':
        return 'time-outline';
      default:
        return 'warning-outline';
    }
  };

  const formatStorageLimit = (limitMB: number): string => {
    if (limitMB === -1) return I18n.t("subscription.unlimited");
    if (limitMB >= 1000) return `${limitMB / 1000}GB`;
    return `${limitMB}MB`;
  };

  const handleLinkPress = async (type: 'privacy' | 'terms') => {
    try {
      const url = type === 'privacy' 
        ? legalLinksService.getPrivacyPolicyUrl()
        : legalLinksService.getTermsOfUseUrl();
      
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          I18n.t("common.error"),
          I18n.t("paywall.linkError")
        );
      }
    } catch (error) {
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("paywall.linkError")
      );
    }
  };

  const handleRestorePurchases = async () => {
    try {
      setLoading(true);
      await subscriptionService.restorePurchases();
      
      Alert.alert(
        I18n.t("paywall.restoreSuccess"),
        I18n.t("paywall.restoreSuccessMessage"),
        [
          {
            text: I18n.t("common.ok"),
            onPress: () => {
              onUpgradeSuccess?.();
              onClose();
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        I18n.t("paywall.restoreError"),
        I18n.t("paywall.restoreErrorMessage")
      );
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: colors.background,
      borderRadius: 16,
      width: '90%',
      height: '80%',
      maxHeight: 600,
      overflow: 'hidden',
      maxWidth: 400,
      alignSelf: 'center',
    },
    safeArea: {
      flex: 1,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    headerTitle: {
      ...typography.styles.h4,
      color: colors.text,
    },
    closeButton: {
      padding: 4,
    },
    scrollContent: {
      paddingVertical: 24,
    },
    limitSection: {
      alignItems: 'center',
      paddingHorizontal: 24,
      marginBottom: 32,
    },
    limitIcon: {
      marginBottom: 16,
    },
    limitTitle: {
      ...typography.styles.h3,
      color: colors.text,
      textAlign: 'center',
      marginBottom: 12,
    },
    limitMessage: {
      ...typography.styles.body,
      color: colors.secondary,
      textAlign: 'center',
      lineHeight: 24,
    },
    plansSection: {
      paddingHorizontal: 24,
    },
    sectionTitle: {
      ...typography.styles.h4,
      color: colors.text,
      marginBottom: 20,
      textAlign: 'center',
    },
    productCard: {
      backgroundColor: colors.backgroundSecondary,
      borderRadius: 12,
      padding: 20,
      marginBottom: 16,
      borderWidth: 2,
      borderColor: "transparent",
    },
    recommendedCard: {
      borderColor: colors.accent,
    },
    recommendedBadge: {
      position: "absolute",
      top: -10,
      right: 20,
      backgroundColor: colors.accent,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
    },
    recommendedText: {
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
      marginBottom: 4,
    },
    pricePeriod: {
      ...typography.styles.body,
      color: colors.textSecondary,
      fontWeight: 'normal',
    },
    subscriptionInfo: {
      ...typography.styles.caption,
      color: colors.textSecondary,
      marginBottom: 8,
      fontStyle: 'italic',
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
    skipButton: {
      marginTop: 16,
      marginHorizontal: 24,
      marginBottom: 24,
    },
    termsSection: {
      marginTop: 32,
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
      textAlign: 'center',
      fontSize: 16,
    },
    termsText: {
      ...typography.styles.bodySmall,
      color: colors.textSecondary,
      lineHeight: 20,
      marginBottom: 16,
    },
    linksContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
    },
    linkButton: {
      paddingVertical: 4,
      paddingHorizontal: 8,
    },
    linkText: {
      ...typography.styles.bodySmall,
      color: colors.text,
      textDecorationLine: 'underline',
    },
    linkSeparator: {
      ...typography.styles.bodySmall,
      color: colors.textSecondary,
    },
    restoreButton: {
      alignItems: 'center',
      paddingVertical: 12,
      marginTop: 16,
    },
    restoreButtonText: {
      ...typography.styles.bodySmall,
      color: colors.text,
      textDecorationLine: 'underline',
    },
  });


  // Allow closing even for expired subscriptions so users can review the app
  const canClose = true;

  return (
    <Modal 
      visible={visible} 
      animationType="slide" 
      transparent
      onRequestClose={canClose ? onClose : undefined}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
              <View style={{ width: 24 }} />
              <Text style={styles.headerTitle}>
                {limitType === 'expired' 
                  ? I18n.t("paywall.subscriptionExpiredTitle")
                  : I18n.t("paywall.limitReachedTitle")}
              </Text>
              {canClose ? (
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color={colors.secondary} />
                </TouchableOpacity>
              ) : (
                <View style={{ width: 24 }} />
              )}
            </View>

            {loading ? (
              <View style={[styles.scrollContent, { justifyContent: 'center', alignItems: 'center', paddingVertical: 100 }]}>
                <PawLoadingIndicator size="large" />
              </View>
            ) : (
              <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Limit Explanation */}
                <View style={styles.limitSection}>
                  <View style={styles.limitIcon}>
                    <Ionicons
                      name={getLimitIcon() as any}
                      size={48}
                      color={colors.primary}
                    />
                  </View>
                  <Text style={styles.limitTitle}>
                    {I18n.t(`paywall.${limitType}.title`)}
                  </Text>
                  <Text style={styles.limitMessage}>
                    {getLimitMessage()}
                  </Text>
                </View>

                {/* Available Plans */}
                <View style={styles.plansSection}>

                  {products
                    .filter(product => {
                      // If this is a storage limit issue, check if user has exceeded household limit
                      if (limitType === 'storage' && currentUsage && maxLimit) {
                        const currentUsageMB = parseFloat(currentUsage.replace(/[^\d.]/g, ''));
                        const householdLimitMB = 100; // Household plan limit
                        
                        // If user has exceeded household plan limits, only show unlimited
                        if (currentUsageMB >= householdLimitMB && product.tier === 'household') {
                          return false;
                        }
                      }
                      
                      // For expired subscriptions or other limits, show both plans
                      return true;
                    })
                    .sort((a, b) => {
                      // Sort so household plan appears first, then unlimited
                      if (a.tier === 'household' && b.tier === 'unlimited') return -1;
                      if (a.tier === 'unlimited' && b.tier === 'household') return 1;
                      return 0;
                    })
                    .map((product) => {
                      return (
                        <View
                          key={product.productId}
                          style={styles.productCard}
                        >

                          <View style={styles.productHeader}>
                            <View style={styles.productIcon}>
                              <Ionicons
                                name={product.tier === 'household' ? 'home' : 'infinite'}
                                size={28}
                                color={product.tier === 'household' ? colors.accent : '#FFD700'}
                              />
                            </View>
                            <Text style={styles.productTitle}>
                              {I18n.t(`subscription.tiers.${product.tier}`)}
                            </Text>
                          </View>

                          <Text style={styles.productPrice}>
                            {product.price}
                            <Text style={styles.pricePeriod}>/month</Text>
                          </Text>
                          <Text style={styles.subscriptionInfo}>
                            {I18n.t("paywall.monthlySubscription")}
                          </Text>
                          <Text style={styles.productDescription}>{product.description}</Text>

                          <View style={styles.featureList}>
                            <View style={styles.featureItem}>
                              <Ionicons name="checkmark" size={16} color={colors.accent} style={styles.featureIcon} />
                              <Text style={styles.featureText}>
                                {I18n.t("subscription.features.storage", {
                                  limit: formatStorageLimit(product.storageLimit),
                                })}
                              </Text>
                            </View>
                            <View style={styles.featureItem}>
                              <Ionicons name="checkmark" size={16} color={colors.accent} style={styles.featureIcon} />
                              <Text style={styles.featureText}>
                                {I18n.t("subscription.features.maxPets", { count: 10 })}
                              </Text>
                            </View>
                            <View style={styles.featureItem}>
                              <Ionicons name="checkmark" size={16} color={colors.accent} style={styles.featureIcon} />
                              <Text style={styles.featureText}>
                                {I18n.t("subscription.features.maxReminders", { count: 200 })}
                              </Text>
                            </View>
                            {product.tier === 'unlimited' && (
                              <View style={styles.featureItem}>
                                <Ionicons name="checkmark" size={16} color={colors.accent} style={styles.featureIcon} />
                                <Text style={styles.featureText}>
                                  {I18n.t("subscription.features.prioritySupport")}
                                </Text>
                              </View>
                            )}
                          </View>

                          <Button
                            title={
                              limitType === 'expired' && product.tier === previousTier
                                ? I18n.t("paywall.renewNow")
                                : I18n.t("paywall.upgradeNow")
                            }
                            onPress={() => handlePurchase(product)}
                            loading={purchasing === product.productId}
                            style={styles.purchaseButton}
                          />
                        </View>
                      );
                    })}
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
                    <TouchableOpacity onPress={() => handleLinkPress('privacy')} style={styles.linkButton}>
                      <Text style={styles.linkText}>
                        {I18n.t("paywall.privacyPolicy")}
                      </Text>
                    </TouchableOpacity>
                    <Text style={styles.linkSeparator}> • </Text>
                    <TouchableOpacity onPress={() => handleLinkPress('terms')} style={styles.linkButton}>
                      <Text style={styles.linkText}>
                        {I18n.t("paywall.termsOfUse")}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity onPress={handleRestorePurchases} style={styles.restoreButton}>
                    <Text style={styles.restoreButtonText}>
                      {I18n.t("paywall.restorePurchases")}
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}

            {canClose && (
              <Button
                title={I18n.t("paywall.maybeLater")}
                onPress={onClose}
                variant="secondary"
                style={styles.skipButton}
              />
            )}
          </SafeAreaView>
        </View>
      </View>
    </Modal>
  );
}