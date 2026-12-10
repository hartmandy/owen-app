import { Input } from "@/src/components/Input";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface HealthInformationStepProps {
  allergies: string;
  setAllergies: (value: string) => void;
  medications: string;
  setMedications: (value: string) => void;
  specialNeeds: string;
  setSpecialNeeds: (value: string) => void;
  notes: string;
  setNotes: (value: string) => void;
}

export function HealthInformationStep({
  allergies,
  setAllergies,
  medications,
  setMedications,
  specialNeeds,
  setSpecialNeeds,
  notes,
  setNotes,
}: HealthInformationStepProps) {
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
        {I18n.t("pets.form.healthDescription")}
      </Text>

      <Input
        label={I18n.t("pets.form.knownAllergies")}
        placeholder={I18n.t("pets.form.allergiesPlaceholder")}
        value={allergies}
        onChangeText={setAllergies}
        numberOfLines={3}
      />

      <Input
        label={I18n.t("pets.form.currentMedications")}
        placeholder={I18n.t("pets.form.medicationsPlaceholder")}
        value={medications}
        onChangeText={setMedications}
        numberOfLines={3}
      />

      <Input
        label={I18n.t("pets.form.specialNeeds")}
        placeholder={I18n.t("pets.form.specialNeedsPlaceholder")}
        value={specialNeeds}
        onChangeText={setSpecialNeeds}
        numberOfLines={3}
      />

      <Input
        label={I18n.t("pets.form.additionalNotes")}
        placeholder={I18n.t("pets.form.notesPlaceholder")}
        value={notes}
        onChangeText={setNotes}
        numberOfLines={4}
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
