import { Button } from "@/src/components/Button";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import React from "react";
import { StyleSheet, Text, View, Image } from "react-native";
import I18n from '@/src/i18n/i18n';

interface EmptyPetsStateProps {
  onAddPet: () => void;
}

export function EmptyPetsState({ onAddPet }: EmptyPetsStateProps) {
  const { colors } = useSafeTheme();
  const styles = createStyles(colors);
  
  return (
    <View style={styles.emptyState}>
      <Image
        source={require("@/assets/images/pet.png")}
        style={styles.emptyStateIcon}
        resizeMode="contain"
      />
      <Text style={styles.emptyStateTitle}>{I18n.t("pets.noPetsAdded")}</Text>
      <Text style={styles.emptyStateDescription}>
        {I18n.t("pets.addFirstPetDescription")}
      </Text>
      <Button
        title={I18n.t("pets.addFirstPetButton")}
        onPress={onAddPet}
        style={styles.emptyStateButton}
      />
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyStateIcon: {
    width: 64,
    height: 64,
    opacity: 0.3,
  },
  emptyStateTitle: {
    ...typography.styles.h4,
    color: colors.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateDescription: {
    ...typography.styles.bodySmall,
    color: colors.secondary,
    textAlign: "center",
    marginBottom: 24,
  },
  emptyStateButton: {
    minWidth: 200,
  },
});