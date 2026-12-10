import { Button } from "@/src/components/Button";
import { DeleteAccountModal } from "@/src/components/DeleteAccountModal";
import { Input } from "@/src/components/Input";
import { LanguageSwitcher } from "@/src/components/LanguageSwitcher";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n, { languageChangeEmitter } from "@/src/i18n/i18n";
import { authService } from "@/src/services/authService";
import { dataService } from "@/src/services/dataService";
import { notificationPreferencesService } from "@/src/services/notificationPreferences";
import { subscriptionCodeService } from "@/src/services/subscriptionCodeService";
import { subscriptionService } from "@/src/services/subscriptionService";
import { useUserStore } from "@/src/store/useUserStore";
import { Ionicons } from "@expo/vector-icons";
import { getAuth } from "@react-native-firebase/auth";
import * as Clipboard from "expo-clipboard";
import * as MailComposer from "expo-mail-composer";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ProfileScreenProps {
  navigation?: any;
}

export function ProfileScreen({ navigation }: ProfileScreenProps) {
  const { colors, isDark, toggleTheme } = useSafeTheme();
  const user = useUserStore((state) => state.user);
  const setUser = useUserStore((state) => state.setUser);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [badgeEnabled, setBadgeEnabled] = useState(true);
  const [, forceUpdate] = useState({});
  const [showEditNameModal, setShowEditNameModal] = useState(false);
  const [editingName, setEditingName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [currentSubscription, setCurrentSubscription] = useState<any>(null);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [loadingCode, setLoadingCode] = useState(false);
  const [linkedUser, setLinkedUser] = useState<any>(null);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    safeArea: {
      flex: 1,
    },
    header: {
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
    },
    headerTitle: {
      ...typography.styles.h2,
    },
    content: {
      flex: 1,
      paddingHorizontal: 24,
      paddingTop: 24,
    },
    profileCard: {
      borderRadius: 12,
      padding: 24,
      marginBottom: 24,
      borderWidth: 1,
    },
    userInfo: {
      gap: 16,
    },
    nameLabel: {
      ...typography.styles.label,
      color: colors.secondary,
      marginBottom: 4,
    },
    nameValue: {
      ...typography.styles.bodyLarge,
      fontFamily: typography.body.semiBold,
      color: colors.text,
    },
    emailLabel: {
      ...typography.styles.label,
      color: colors.secondary,
      marginBottom: 4,
    },
    emailValue: {
      ...typography.styles.body,
      fontFamily: typography.body.semiBold,
      color: colors.text,
    },
    section: {
      borderRadius: 12,
      padding: 24,
      marginBottom: 24,
      borderWidth: 1,
    },
    sectionTitle: {
      ...typography.styles.h4,
      color: colors.text,
      marginBottom: 20,
    },
    settingRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    lastSettingRow: {
      borderBottomWidth: 0,
    },
    settingInfo: {
      flex: 1,
      marginRight: 16,
    },
    settingLabel: {
      ...typography.styles.button,
      color: colors.text,
      marginBottom: 2,
    },
    settingDescription: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    supportButton: {
      backgroundColor: colors.backgroundSecondary,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.borderLight,
      marginBottom: 12,
    },
    supportButtonContent: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 16,
      paddingHorizontal: 16,
    },
    supportButtonText: {
      ...typography.styles.button,
      flex: 1,
      color: colors.text,
      marginLeft: 12,
    },
    actions: {
      paddingBottom: 32,
      marginTop: 8,
    },
    subscriptionButton: {
      width: "100%",
      marginBottom: 12,
    },
    signOutButton: {
      width: "100%",
    },
    deleteAccountButton: {
      width: "100%",
      marginTop: 12,
    },
    languageSwitcherRow: {
      paddingVertical: 8,
    },
    nameRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
    },
    nameContainer: {
      flex: 1,
    },
    editButton: {
      padding: 8,
      marginTop: -8,
      marginRight: -8,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "flex-start",
      paddingHorizontal: 24,
      paddingTop: 100,
    },
    modalContent: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 24,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    },
    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 24,
    },
    modalTitle: {
      ...typography.styles.h3,
      color: colors.text,
    },
    modalBody: {
      marginBottom: 24,
    },
    modalActions: {
      flexDirection: "row",
      gap: 12,
    },
    cancelButton: {
      flex: 1,
    },
    saveButton: {
      flex: 2,
    },
    sharingSection: {
      borderRadius: 12,
      padding: 24,
      marginBottom: 24,
      borderWidth: 1,
    },
    sharingTitle: {
      ...typography.styles.h4,
      color: colors.text,
      marginBottom: 16,
    },
    sharingDescription: {
      ...typography.styles.body,
      color: colors.secondary,
      marginBottom: 20,
    },
    codeContainer: {
      backgroundColor: colors.cardBackground,
      borderRadius: 8,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    codeLabel: {
      ...typography.styles.label,
      color: colors.secondary,
      marginBottom: 8,
    },
    codeValue: {
      ...typography.styles.h3,
      fontFamily: typography.body.semiBold,
      color: colors.primary,
      letterSpacing: 2,
    },
    codeActions: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 16,
    },
    codeButton: {
      flex: 1,
    },
    linkedUserContainer: {
      backgroundColor: colors.cardBackground,
      borderRadius: 8,
      padding: 16,
      marginTop: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    linkedUserTitle: {
      ...typography.styles.label,
      color: colors.secondary,
      marginBottom: 8,
    },
    linkedUserInfo: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    linkedUserDetails: {
      flex: 1,
    },
    linkedUserName: {
      ...typography.styles.bodyLarge,
      fontFamily: typography.body.semiBold,
      color: colors.text,
      marginBottom: 4,
    },
    linkedUserEmail: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    removeButton: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 6,
      backgroundColor: colors.error + "10",
    },
    removeButtonText: {
      ...typography.styles.bodySmall,
      color: colors.error,
      fontFamily: typography.body.semiBold,
    },
  });

  useEffect(() => {
    loadNotificationPreferences();
  }, []);

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    const syncUserIfNeeded = async () => {
      if (!user) {
        const auth = getAuth();
        const firebaseUser = auth.currentUser;

        if (firebaseUser) {
          try {
            const syncedUser = await authService.syncUserWithDatabase(
              firebaseUser
            );
          } catch (error) {}
        }
      }
    };

    syncUserIfNeeded();
  }, [user]);

  useEffect(() => {
    loadSubscriptionData();
  }, [user?.id]);

  const loadSubscriptionData = async () => {
    if (!user?.id) return;

    try {
      const subscription = await subscriptionService.getCurrentSubscription(
        user.id
      );
      setCurrentSubscription(subscription);

      // Only show code generation for users who PAID for unlimited plan
      // NOT for users who redeemed a code (they have linkedSubscriptionCodeId set)
      const isPrimaryUnlimitedUser =
        subscription?.tier === "unlimited" &&
        subscription.isActive &&
        !user?.linkedSubscriptionCodeId;

      if (isPrimaryUnlimitedUser) {
        const code = await subscriptionCodeService.getCodeForUser(user.id);
        setInviteCode(code?.code || null);

        const linked = await subscriptionCodeService.getLinkedUser(user.id);
        setLinkedUser(linked);
      } else {
      }
    } catch (error) {
      console.error("Failed to load subscription data:", error);
    }
  };

  const handleGenerateCode = async () => {
    if (!user?.id) return;

    setLoadingCode(true);
    try {
      const code = await subscriptionCodeService.generateCodeForUser(user.id);
      setInviteCode(code.code);
      Alert.alert(
        I18n.t("subscription.sharing.codeGenerated"),
        I18n.t("subscription.sharing.codeGeneratedMessage", { code: code.code })
      );
    } catch (error: any) {
      Alert.alert(
        I18n.t("common.error"),
        error.message || I18n.t("subscription.sharing.codeGenerationFailed")
      );
    } finally {
      setLoadingCode(false);
    }
  };

  const handleCopyCode = async () => {
    if (inviteCode) {
      await Clipboard.setStringAsync(inviteCode);
      Alert.alert(
        I18n.t("common.success"),
        I18n.t("subscription.sharing.codeCopied")
      );
    }
  };

  const handleRemoveLinkedUser = async () => {
    if (!user?.id || !linkedUser) return;

    Alert.alert(
      I18n.t("subscription.sharing.removeUser"),
      I18n.t("subscription.sharing.removeUserConfirm", {
        name: linkedUser.name,
      }),
      [
        { text: I18n.t("common.cancel"), style: "cancel" },
        {
          text: I18n.t("common.remove"),
          style: "destructive",
          onPress: async () => {
            try {
              await subscriptionCodeService.unlinkUser(user.id);
              setLinkedUser(null);
              await loadSubscriptionData();
              Alert.alert(
                I18n.t("common.success"),
                I18n.t("subscription.sharing.userRemoved")
              );
            } catch (error: any) {
              Alert.alert(I18n.t("common.error"), error.message);
            }
          },
        },
      ]
    );
  };

  const loadNotificationPreferences = async () => {
    const prefs = await notificationPreferencesService.loadPreferences();
    setNotificationsEnabled(prefs.notificationsEnabled);
    setSoundEnabled(prefs.soundEnabled);
    setBadgeEnabled(prefs.badgeEnabled);
  };

  const handleNotificationsToggle = async (value: boolean) => {
    setNotificationsEnabled(value);
    await notificationPreferencesService.updateNotificationsEnabled(value);
  };

  const handleSoundToggle = async (value: boolean) => {
    setSoundEnabled(value);
    await notificationPreferencesService.updateSoundEnabled(value);
  };

  const handleBadgeToggle = async (value: boolean) => {
    setBadgeEnabled(value);
    await notificationPreferencesService.updateBadgeEnabled(value);
  };

  const handleEditName = () => {
    setEditingName(user?.name || "");
    setShowEditNameModal(true);
  };

  const handleSaveName = async () => {
    if (!editingName.trim()) {
      Alert.alert(I18n.t("common.error"), I18n.t("profile.nameRequired"));
      return;
    }

    if (!user?.id) {
      Alert.alert(I18n.t("common.error"), I18n.t("profile.userNotFound"));
      return;
    }

    setSavingName(true);
    try {
      // Update in database
      await dataService.updateUser(user.id, { name: editingName.trim() });

      // Update in store
      setUser({
        ...user,
        name: editingName.trim(),
      });

      setShowEditNameModal(false);
      Alert.alert(I18n.t("common.success"), I18n.t("profile.nameUpdated"));
    } catch (error) {
      Alert.alert(I18n.t("common.error"), I18n.t("profile.nameUpdateFailed"));
    } finally {
      setSavingName(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      I18n.t("profile.signOut"),
      I18n.t("profile.signOutConfirmation"),
      [
        { text: I18n.t("common.cancel"), style: "cancel" },
        {
          text: I18n.t("profile.signOut"),
          style: "destructive",
          onPress: async () => {
            await authService.signOut();
          },
        },
      ]
    );
  };

  const handleDeleteAccount = async () => {
    try {
      if (!user?.id) {
        Alert.alert(I18n.t("common.error"), I18n.t("profile.userNotFound"));
        return;
      }

      // First, clean up data listeners to prevent permission errors
      dataService.cleanup();

      // Delete user data from database
      await dataService.deleteUserAccount(user.id);

      // Delete Firebase auth account
      const auth = getAuth();
      const firebaseUser = auth.currentUser;
      if (firebaseUser) {
        await firebaseUser.delete();
      }

      // Clear local storage
      await authService.signOut();

      setShowDeleteAccountModal(false);
    } catch (error: any) {
      if (error.code === "auth/requires-recent-login") {
        Alert.alert(
          I18n.t("common.error"),
          I18n.t("profile.requiresRecentLogin"),
          [
            { text: I18n.t("common.cancel"), style: "cancel" },
            {
              text: I18n.t("profile.signInAgain"),
              onPress: async () => {
                await authService.signOut();
              },
            },
          ]
        );
      } else if (error.code === "auth/no-current-user") {
        dataService.cleanup();
        await authService.signOut();
        setShowDeleteAccountModal(false);
      } else {
        Alert.alert(
          I18n.t("common.error"),
          I18n.t("profile.deleteAccountFailed")
        );
      }
    }
  };

  const handleEmailSupport = async () => {
    try {
      const isAvailable = await MailComposer.isAvailableAsync();

      if (isAvailable) {
        const emailOptions: MailComposer.MailComposerOptions = {
          recipients: ["heronsoftwarestudio@gmail.com"],
          subject: "Owen Support Request",
          body: `Hi there,\n\nI need help with Owen mobile app.\n\nUser: ${
            user?.name || "Unknown"
          }\nEmail: ${user?.email || "Unknown"}\n\nDescription of issue:\n\n`,
        };

        Alert.alert(
          I18n.t("profile.emailSupport"),
          "This will open your email app. Please review the message and tap 'Send' to submit your support request.",
          [
            { text: I18n.t("common.cancel"), style: "cancel" },
            {
              text: "Open Email",
              onPress: async () => {
                try {
                  const result = await MailComposer.composeAsync(emailOptions);

                  if (
                    result.status === MailComposer.MailComposerStatus.CANCELLED
                  ) {
                  } else if (
                    result.status === MailComposer.MailComposerStatus.SAVED
                  ) {
                    Alert.alert(
                      "Draft Saved",
                      "Your support request has been saved as a draft. You can send it later from your email app."
                    );
                  } else if (
                    result.status === MailComposer.MailComposerStatus.SENT
                  ) {
                    Alert.alert(
                      "Support Request Sent",
                      "Thank you! Your support request has been sent. We'll get back to you soon."
                    );
                  }
                } catch (error) {
                  Alert.alert(
                    "Email Issue",
                    "There was an issue opening the email composer. Please try again or email us directly at heronsoftwarestudio@gmail.com"
                  );
                }
              },
            },
          ]
        );
      } else {
        const emailUrl = `mailto:heronsoftwarestudio@gmail.com?subject=Owen Support Request&body=Hi there,%0A%0AI need help with Owen mobile app.%0A%0AUser: ${encodeURIComponent(
          user?.name || "Unknown"
        )}%0AEmail: ${encodeURIComponent(
          user?.email || "Unknown"
        )}%0A%0ADescription of issue:%0A%0A`;

        const canOpen = await Linking.canOpenURL(emailUrl);
        if (canOpen) {
          Alert.alert(
            I18n.t("profile.emailSupport"),
            "This will open your default email app. Please review the message and tap 'Send' to submit your support request.",
            [
              { text: I18n.t("common.cancel"), style: "cancel" },
              {
                text: "Open Email",
                onPress: async () => {
                  await Linking.openURL(emailUrl);
                },
              },
            ]
          );
        } else {
          Alert.alert(
            I18n.t("common.error"),
            "No email app is available on this device. Please email us directly at heronsoftwarestudio@gmail.com or contact support through the App Store."
          );
        }
      }
    } catch (error) {
      Alert.alert(
        I18n.t("common.error"),
        "Unable to open email app. Please email us directly at heronsoftwarestudio@gmail.com"
      );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea}>
        <View
          style={[styles.header, { borderBottomColor: colors.borderLight }]}
        >
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {I18n.t("profile.title")}
          </Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View
            style={[
              styles.profileCard,
              {
                backgroundColor: colors.background,
                borderColor: colors.borderLight,
              },
            ]}
          >
            <View style={styles.userInfo}>
              <View>
                <View style={styles.nameRow}>
                  <View style={styles.nameContainer}>
                    <Text style={styles.nameLabel}>
                      {I18n.t("profile.name")}
                    </Text>
                    <Text style={styles.nameValue}>
                      {user?.name ||
                        getAuth().currentUser?.displayName ||
                        I18n.t("profile.unknown")}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={handleEditName}
                    style={styles.editButton}
                  >
                    <Ionicons name="pencil" size={20} color={colors.primary} />
                  </TouchableOpacity>
                </View>
              </View>
              <View>
                <Text style={styles.emailLabel}>{I18n.t("profile.email")}</Text>
                <Text style={styles.emailValue}>
                  {user?.email ||
                    getAuth().currentUser?.email ||
                    I18n.t("profile.unknown")}
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.section,
              {
                backgroundColor: colors.background,
                borderColor: colors.borderLight,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {I18n.t("profile.language")}
            </Text>
            <View style={styles.languageSwitcherRow}>
              <LanguageSwitcher variant="button" />
            </View>
          </View>

          <View
            style={[
              styles.section,
              {
                backgroundColor: colors.background,
                borderColor: colors.borderLight,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {I18n.t("profile.appearance")}
            </Text>

            <View style={[styles.settingRow, styles.lastSettingRow]}>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingLabel, { color: colors.text }]}>
                  {isDark ? I18n.t("profile.dark") : I18n.t("profile.light")}
                </Text>
                <Text
                  style={[
                    styles.settingDescription,
                    { color: colors.textSecondary },
                  ]}
                >
                  {isDark ? I18n.t("profile.switchToLight") : I18n.t("profile.switchToDark")} {I18n.t("profile.appearanceDescription")}
                </Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.borderLight, true: colors.accent }}
                thumbColor={isDark ? colors.primary : colors.secondary}
                accessible={true}
                accessibilityRole="switch"
                accessibilityLabel={
                  isDark ? I18n.t("profile.dark") + " mode enabled" : I18n.t("profile.light") + " mode enabled"
                }
                accessibilityHint={
                  isDark ? I18n.t("profile.switchToLight") : I18n.t("profile.switchToDark")
                }
              />
            </View>
          </View>

          <View
            style={[
              styles.section,
              {
                backgroundColor: colors.background,
                borderColor: colors.borderLight,
              },
            ]}
          >
            <Text style={styles.sectionTitle}>
              {I18n.t("profile.notifications")}
            </Text>

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>
                  {I18n.t("profile.pushNotifications")}
                </Text>
                <Text style={styles.settingDescription}>
                  {I18n.t("profile.pushNotificationsDescription")}
                </Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={handleNotificationsToggle}
                trackColor={{ false: colors.borderLight, true: colors.accent }}
                thumbColor={
                  notificationsEnabled ? colors.primary : colors.secondary
                }
              />
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>
                  {I18n.t("profile.sound")}
                </Text>
                <Text style={styles.settingDescription}>
                  {I18n.t("profile.soundDescription")}
                </Text>
              </View>
              <Switch
                value={soundEnabled}
                onValueChange={handleSoundToggle}
                trackColor={{ false: colors.borderLight, true: colors.accent }}
                thumbColor={soundEnabled ? colors.primary : colors.secondary}
              />
            </View>

            <View style={[styles.settingRow, styles.lastSettingRow]}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>
                  {I18n.t("profile.badgeCount")}
                </Text>
                <Text style={styles.settingDescription}>
                  {I18n.t("profile.badgeCountDescription")}
                </Text>
              </View>
              <Switch
                value={badgeEnabled}
                onValueChange={handleBadgeToggle}
                trackColor={{ false: colors.borderLight, true: colors.accent }}
                thumbColor={badgeEnabled ? colors.primary : colors.secondary}
              />
            </View>
          </View>

          <View
            style={[
              styles.section,
              {
                backgroundColor: colors.background,
                borderColor: colors.borderLight,
              },
            ]}
          >
            <Text style={styles.sectionTitle}>{I18n.t("profile.about")}</Text>

            <TouchableOpacity
              style={styles.supportButton}
              onPress={handleEmailSupport}
            >
              <View style={styles.supportButtonContent}>
                <Ionicons
                  name="mail-outline"
                  size={24}
                  color={colors.primary}
                />
                <Text style={styles.supportButtonText}>
                  {I18n.t("profile.emailSupport")}
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.secondary}
                />
              </View>
            </TouchableOpacity>
          </View>

          {/* Share Subscription Section - Only show if user PAID for unlimited plan (not code redeemers) */}
          {currentSubscription?.tier === "unlimited" &&
            currentSubscription.isActive &&
            !user?.linkedSubscriptionCodeId && (
              <View
                style={[
                  styles.sharingSection,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.borderLight,
                  },
                ]}
              >
                <Text style={styles.sharingTitle}>
                  {I18n.t("subscription.sharing.title")}
                </Text>
                <Text style={styles.sharingDescription}>
                  {I18n.t("subscription.sharing.description")}
                </Text>

                {inviteCode ? (
                  <>
                    <View style={styles.codeContainer}>
                      <Text style={styles.codeLabel}>
                        {I18n.t("subscription.sharing.yourCode")}
                      </Text>
                      <Text style={styles.codeValue}>{inviteCode}</Text>
                    </View>

                    <Button
                      title={I18n.t("subscription.sharing.copyCode")}
                      onPress={handleCopyCode}
                      variant="primary"
                    />

                    {linkedUser && (
                      <View style={styles.linkedUserContainer}>
                        <Text style={styles.linkedUserTitle}>
                          {I18n.t("subscription.sharing.linkedUser")}
                        </Text>
                        <View style={styles.linkedUserInfo}>
                          <View style={styles.linkedUserDetails}>
                            <Text style={styles.linkedUserName}>
                              {linkedUser.name}
                            </Text>
                            <Text style={styles.linkedUserEmail}>
                              {linkedUser.email}
                            </Text>
                          </View>
                          <TouchableOpacity
                            style={styles.removeButton}
                            onPress={handleRemoveLinkedUser}
                          >
                            <Text style={styles.removeButtonText}>
                              {I18n.t("common.remove")}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}
                  </>
                ) : (
                  <Button
                    title={I18n.t("subscription.sharing.generateCode")}
                    onPress={handleGenerateCode}
                    loading={loadingCode}
                    variant="primary"
                  />
                )}
              </View>
            )}

          <View style={styles.actions}>
            <Button
              title={I18n.t("subscription.title")}
              onPress={() => navigation?.navigate("Subscription")}
              variant="primary"
              style={styles.subscriptionButton}
            />
            <Button
              title={I18n.t("profile.signOut")}
              onPress={handleSignOut}
              variant="secondary"
              style={styles.signOutButton}
            />

            <Button
              title={I18n.t("profile.deleteAccount")}
              onPress={() => setShowDeleteAccountModal(true)}
              variant="secondary"
              style={{
                ...styles.deleteAccountButton,
                borderColor: colors.error,
              }}
              textStyle={{ color: colors.error }}
            />
          </View>
        </ScrollView>

        <Modal
          visible={showEditNameModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowEditNameModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {I18n.t("profile.editName")}
                </Text>
                <TouchableOpacity onPress={() => setShowEditNameModal(false)}>
                  <Ionicons name="close" size={24} color={colors.secondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.modalBody}>
                <Input
                  label={I18n.t("profile.name")}
                  placeholder={I18n.t("profile.enterYourName")}
                  value={editingName}
                  onChangeText={setEditingName}
                  autoFocus
                />
              </View>

              <View style={styles.modalActions}>
                <Button
                  title={I18n.t("common.cancel")}
                  onPress={() => setShowEditNameModal(false)}
                  variant="secondary"
                  style={styles.cancelButton}
                />
                <Button
                  title={I18n.t("common.save")}
                  onPress={handleSaveName}
                  loading={savingName}
                  disabled={!editingName.trim() || savingName}
                  style={styles.saveButton}
                />
              </View>
            </View>
          </View>
        </Modal>

        <DeleteAccountModal
          visible={showDeleteAccountModal}
          onClose={() => setShowDeleteAccountModal(false)}
          onDelete={handleDeleteAccount}
        />
      </SafeAreaView>
    </View>
  );
}
