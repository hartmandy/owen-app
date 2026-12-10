import { Button } from "@/src/components/Button";
import I18n from "@/src/i18n/i18n";
import { ProfileScreenStyles } from "@/src/screens/ProfileScreen.styles";
import { ThemeColors } from "@/src/types/theme";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface SubscriptionSharingSectionProps {
  styles: ProfileScreenStyles;
  colors: ThemeColors;
  inviteCode: string | null;
  linkedUser: any;
  loadingCode: boolean;
  onCopyCode: () => void;
  onGenerateCode: () => void;
  onRemoveLinkedUser: () => void;
}

export function SubscriptionSharingSection({
  styles,
  colors,
  inviteCode,
  linkedUser,
  loadingCode,
  onCopyCode,
  onGenerateCode,
  onRemoveLinkedUser,
}: SubscriptionSharingSectionProps) {
  return (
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
            onPress={onCopyCode}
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
                  onPress={onRemoveLinkedUser}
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
          onPress={onGenerateCode}
          loading={loadingCode}
          variant="primary"
        />
      )}
    </View>
  );
}
