import { Button } from "@/src/components/Button";
import { DeleteAccountModal } from "@/src/components/DeleteAccountModal";
import {
  AboutSection,
  AppearanceSection,
  EditNameModal,
  LanguageSection,
  NotificationSettingsSection,
  ProfileInfoCard,
  SubscriptionSharingSection,
} from "@/src/components/profile";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n, { languageChangeEmitter } from "@/src/i18n/i18n";
import { authService } from "@/src/services/authService";
import { dataService } from "@/src/services/dataService";
import { notificationPreferencesService } from "@/src/services/notificationPreferences";
import { subscriptionCodeService } from "@/src/services/subscriptionCodeService";
import { subscriptionService } from "@/src/services/subscriptionService";
import { useUserStore } from "@/src/store/useUserStore";
import { getAuth } from "@react-native-firebase/auth";
import * as Clipboard from "expo-clipboard";
import * as MailComposer from "expo-mail-composer";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createProfileScreenStyles } from "./ProfileScreen.styles";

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

  const styles = createProfileScreenStyles(colors);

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
          <ProfileInfoCard
            styles={styles}
            colors={colors}
            user={user}
            onEditName={handleEditName}
          />

          <LanguageSection styles={styles} colors={colors} />

          <AppearanceSection
            styles={styles}
            colors={colors}
            isDark={isDark}
            toggleTheme={toggleTheme}
          />

          <NotificationSettingsSection
            styles={styles}
            colors={colors}
            notificationsEnabled={notificationsEnabled}
            soundEnabled={soundEnabled}
            badgeEnabled={badgeEnabled}
            onNotificationsToggle={handleNotificationsToggle}
            onSoundToggle={handleSoundToggle}
            onBadgeToggle={handleBadgeToggle}
          />

          <AboutSection
            styles={styles}
            colors={colors}
            onEmailSupport={handleEmailSupport}
          />

          {/* Share Subscription Section - Only show if user PAID for unlimited plan (not code redeemers) */}
          {currentSubscription?.tier === "unlimited" &&
            currentSubscription.isActive &&
            !user?.linkedSubscriptionCodeId && (
              <SubscriptionSharingSection
                styles={styles}
                colors={colors}
                inviteCode={inviteCode}
                linkedUser={linkedUser}
                loadingCode={loadingCode}
                onCopyCode={handleCopyCode}
                onGenerateCode={handleGenerateCode}
                onRemoveLinkedUser={handleRemoveLinkedUser}
              />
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

        <EditNameModal
          styles={styles}
          colors={colors}
          visible={showEditNameModal}
          editingName={editingName}
          setEditingName={setEditingName}
          savingName={savingName}
          onClose={() => setShowEditNameModal(false)}
          onSave={handleSaveName}
        />

        <DeleteAccountModal
          visible={showDeleteAccountModal}
          onClose={() => setShowDeleteAccountModal(false)}
          onDelete={handleDeleteAccount}
        />
      </SafeAreaView>
    </View>
  );
}
