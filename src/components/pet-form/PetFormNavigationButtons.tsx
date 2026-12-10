import { Button } from "@/src/components/Button";
import I18n from "@/src/i18n/i18n";
import { AddEditPetScreenStyles } from "@/src/screens/pets/AddEditPetScreen.styles";
import React from "react";
import { View } from "react-native";

interface PetFormNavigationButtonsProps {
  styles: AddEditPetScreenStyles;
  currentSection: number;
  sections: string[];
  isEditMode: boolean;
  loading: boolean;
  canProceed: () => boolean;
  onPrevious: () => void;
  onNext: () => void;
  onSave: () => void;
}

export function PetFormNavigationButtons({
  styles,
  currentSection,
  sections,
  isEditMode,
  loading,
  canProceed,
  onPrevious,
  onNext,
  onSave,
}: PetFormNavigationButtonsProps) {
  return (
    <View style={styles.buttonContainer}>
      {currentSection > 0 && (
        <Button
          title={I18n.t("common.back")}
          onPress={onPrevious}
          variant="secondary"
          style={styles.backButton}
        />
      )}

      {currentSection < sections.length - 1 ? (
        <>
          <Button
            title={I18n.t("common.next")}
            onPress={onNext}
            disabled={!canProceed()}
            style={currentSection === 0 && isEditMode ? styles.nextButtonAdjusted : styles.nextButton}
          />
          {isEditMode && (
            <Button
              title={I18n.t("common.save")}
              onPress={onSave}
              loading={loading}
              variant="primary"
              style={styles.saveButton}
            />
          )}
        </>
      ) : (
        <Button
          title={
            isEditMode ? I18n.t("common.save") : I18n.t("pets.addPet")
          }
          onPress={onSave}
          loading={loading}
          disabled={!canProceed()}
          style={styles.nextButton}
        />
      )}
    </View>
  );
}
