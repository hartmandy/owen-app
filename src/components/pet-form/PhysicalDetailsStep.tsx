import { Input } from "@/src/components/Input";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import { Pet } from "@/src/types";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface PhysicalDetailsStepProps {
  weight: string;
  setWeight: (value: string) => void;
  weightUnit: Pet["weightUnit"];
  setWeightUnit: (value: Pet["weightUnit"]) => void;
  color: string;
  setcolor: (value: string) => void;
  markings: string;
  setMarkings: (value: string) => void;
  microchipNumber: string;
  setMicrochipNumber: (value: string) => void;
}

const WEIGHT_UNITS = [
  { id: "lbs", label: "lbs" },
  { id: "kg", label: "kg" },
] as const;

export function PhysicalDetailsStep({
  weight,
  setWeight,
  weightUnit,
  setWeightUnit,
  color,
  setcolor,
  markings,
  setMarkings,
  microchipNumber,
  setMicrochipNumber,
}: PhysicalDetailsStepProps) {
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
      <View style={styles.weightContainer}>
        <View style={styles.weightInput}>
          <Input
            label={I18n.t("pets.form.weight")}
            placeholder={I18n.t("pets.form.weightPlaceholder")}
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
          />
        </View>
        <View style={styles.weightUnitContainer}>
          <View style={styles.weightUnitSelector}>
            {WEIGHT_UNITS.map((unit) => (
              <TouchableOpacity
                key={unit.id}
                style={[
                  styles.weightUnitOption,
                  weightUnit === unit.id && styles.weightUnitOptionSelected,
                ]}
                onPress={() => setWeightUnit(unit.id as Pet["weightUnit"])}
              >
                <Text
                  style={[
                    styles.weightUnitText,
                    weightUnit === unit.id && styles.weightUnitTextSelected,
                  ]}
                >
                  {unit.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <Input
        label={I18n.t("pets.form.color")}
        placeholder={I18n.t("pets.form.colorPlaceholder")}
        value={color}
        onChangeText={setcolor}
      />

      <Input
        label={I18n.t("pets.form.markings")}
        placeholder={I18n.t("pets.form.markingsPlaceholder")}
        value={markings}
        onChangeText={setMarkings}
        numberOfLines={1}
      />

      <Input
        label={I18n.t("pets.form.microchipNumber")}
        placeholder={I18n.t("pets.form.microchipPlaceholder")}
        value={microchipNumber}
        onChangeText={setMicrochipNumber}
      />
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  section: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  weightContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  weightInput: {
    flex: 2,
  },
  weightUnitContainer: {
    flex: 1,
    justifyContent: "center",
  },
  weightUnitSelector: {
    flexDirection: "row",
    gap: 4,
    marginTop: 6,
  },
  weightUnitOption: {
    flex: 1,
    height: 48,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  weightUnitOptionSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  weightUnitText: {
    ...typography.styles.bodySmall,
    color: colors.textSecondary,
  },
  weightUnitTextSelected: {
    color: colors.textInverse,
    fontFamily: typography.body.semiBold,
  },
});
