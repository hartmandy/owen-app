import { Input } from "@/src/components/Input";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface EmergencyContactStepProps {
  emergencyContactName: string;
  setEmergencyContactName: (value: string) => void;
  emergencyContactPhone: string;
  emergencyPhoneError?: string;
  handleEmergencyPhoneChange: (value: string) => void;
  emergencyContactRelation: string;
  setEmergencyContactRelation: (value: string) => void;
}

export function EmergencyContactStep({
  emergencyContactName,
  setEmergencyContactName,
  emergencyContactPhone,
  emergencyPhoneError,
  handleEmergencyPhoneChange,
  emergencyContactRelation,
  setEmergencyContactRelation,
}: EmergencyContactStepProps) {
  const { colors } = useSafeTheme();
  const [, forceUpdate] = useState({});

  const styles = StyleSheet.create({
    section: {
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
    sectionDescription: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      marginBottom: 20,
    },
  });

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionDescription}>
        {I18n.t("pets.form.emergencyContactDescription")}
      </Text>

      <Input
        label={I18n.t("pets.form.emergencyContactName")}
        placeholder={I18n.t("pets.form.emergencyContactNamePlaceholder")}
        value={emergencyContactName}
        onChangeText={setEmergencyContactName}
      />

      <Input
        label={I18n.t("pets.form.emergencyContactPhone")}
        placeholder={I18n.t("pets.form.emergencyContactPhonePlaceholder")}
        value={emergencyContactPhone}
        onChangeText={handleEmergencyPhoneChange}
        keyboardType="phone-pad"
        error={emergencyPhoneError}
      />

      <Input
        label={I18n.t("pets.form.relationship")}
        placeholder={I18n.t("pets.form.relationshipPlaceholder")}
        value={emergencyContactRelation}
        onChangeText={setEmergencyContactRelation}
      />
    </View>
  );
}

