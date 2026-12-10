import { Input } from "@/src/components/Input";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface PetInsuranceStepProps {
  insuranceName: string;
  setInsuranceName: (value: string) => void;
  insuranceNumber: string;
  insurancePhoneError?: string;
  handleInsurancePhoneChange: (value: string) => void;
  insurancePolicyNumber: string;
  setInsurancePolicyNumber: (value: string) => void;
}

export function PetInsuranceStep({
  insuranceName,
  setInsuranceName,
  insuranceNumber,
  insurancePhoneError,
  handleInsurancePhoneChange,
  insurancePolicyNumber,
  setInsurancePolicyNumber,
}: PetInsuranceStepProps) {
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
        {I18n.t("pets.form.insuranceDescription")}
      </Text>

      <Input
        label={I18n.t("pets.form.insuranceCompany")}
        placeholder={I18n.t("pets.form.insuranceCompanyPlaceholder")}
        value={insuranceName}
        onChangeText={setInsuranceName}
      />

      <Input
        label={I18n.t("pets.form.insurancePhone")}
        placeholder={I18n.t("pets.form.insurancePhonePlaceholder")}
        value={insuranceNumber}
        onChangeText={handleInsurancePhoneChange}
        keyboardType="phone-pad"
        error={insurancePhoneError}
      />

      <Input
        label={I18n.t("pets.form.policyNumber")}
        placeholder={I18n.t("pets.form.policyNumberPlaceholder")}
        value={insurancePolicyNumber}
        onChangeText={setInsurancePolicyNumber}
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
