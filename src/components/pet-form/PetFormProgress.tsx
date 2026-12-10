import I18n from "@/src/i18n/i18n";
import { AddEditPetScreenStyles } from "@/src/screens/pets/AddEditPetScreen.styles";
import React from "react";
import { Text, View } from "react-native";

interface PetFormProgressProps {
  styles: AddEditPetScreenStyles;
  currentSection: number;
  sections: string[];
}

export function PetFormProgress({
  styles,
  currentSection,
  sections,
}: PetFormProgressProps) {
  return (
    <View style={styles.progressContainer}>
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${((currentSection + 1) / sections.length) * 100}%` },
          ]}
        />
      </View>
      <Text style={styles.progressText}>
        {I18n.t("pets.addEditPet.stepOf", {
          current: currentSection + 1,
          total: sections.length,
          section: sections[currentSection],
        })}
      </Text>
    </View>
  );
}
