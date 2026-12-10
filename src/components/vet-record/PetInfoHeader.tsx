import { typography } from "@/src/constants/typography";
import { Pet } from "@/src/types";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface PetInfoHeaderProps {
  pet: Pet;
}

export function PetInfoHeader({ pet }: PetInfoHeaderProps) {
  const { colors } = useSafeTheme();
  const styles = createStyles(colors);
  
  return (
    <View style={styles.petInfo}>
      <Text style={styles.petName}>{pet?.name}</Text>
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  petInfo: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  petName: {
    ...typography.styles.h4,
    color: colors.text,
  },
});