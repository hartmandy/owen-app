import I18n from "@/src/i18n/i18n";
import { ProfileScreenStyles } from "@/src/screens/ProfileScreen.styles";
import { User } from "@/src/types";
import { ThemeColors } from "@/src/types/theme";
import { Ionicons } from "@expo/vector-icons";
import { getAuth } from "@react-native-firebase/auth";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ProfileInfoCardProps {
  styles: ProfileScreenStyles;
  colors: ThemeColors;
  user: User | null;
  onEditName: () => void;
}

export function ProfileInfoCard({
  styles,
  colors,
  user,
  onEditName,
}: ProfileInfoCardProps) {
  return (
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
              onPress={onEditName}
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
  );
}
