import { Input } from "@/src/components/Input";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface VeterinarianStepProps {
  veterinarianName: string;
  setVeterinarianName: (value: string) => void;
  veterinarianPhone: string;
  vetPhoneError?: string;
  handleVetPhoneChange: (value: string) => void;
  veterinarianAddress: string;
  setVeterinarianAddress: (value: string) => void;
}

export function VeterinarianStep({
  veterinarianName,
  setVeterinarianName,
  veterinarianPhone,
  vetPhoneError,
  handleVetPhoneChange,
  veterinarianAddress,
  setVeterinarianAddress,
}: VeterinarianStepProps) {
  const { colors } = useSafeTheme();
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  const styles = createStyles(colors);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionDescription}>
        {I18n.t("pets.form.veterinarianDescription")}
      </Text>

      <Input
        label={I18n.t("pets.form.veterinarianName")}
        placeholder={I18n.t("pets.form.veterinarianNamePlaceholder")}
        value={veterinarianName}
        onChangeText={setVeterinarianName}
      />

      <Input
        label={I18n.t("pets.form.veterinarianPhone")}
        placeholder={I18n.t("pets.form.veterinarianPhonePlaceholder")}
        value={veterinarianPhone}
        onChangeText={handleVetPhoneChange}
        keyboardType="phone-pad"
        error={vetPhoneError}
      />

      <Input
        label={I18n.t("pets.form.veterinarianAddress")}
        placeholder={I18n.t("pets.form.veterinarianAddressPlaceholder")}
        value={veterinarianAddress}
        onChangeText={setVeterinarianAddress}
        numberOfLines={3}
      />
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  section: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  sectionDescription: {
    ...typography.styles.bodySmall,
    color: colors.textSecondary,
    marginBottom: 20,
  },
});
