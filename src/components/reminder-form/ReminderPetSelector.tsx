import { Button } from "@/src/components/Button";
import I18n from "@/src/i18n/i18n";
import { AddEditReminderScreenStyles } from "@/src/screens/reminders/AddEditReminderScreen.styles";
import { Pet } from "@/src/types";
import { ThemeColors } from "@/src/types/theme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ReminderPetSelectorProps {
  styles: AddEditReminderScreenStyles;
  colors: ThemeColors;
  pets: Pet[];
  selectedPetIds: string[];
  setSelectedPetIds: React.Dispatch<React.SetStateAction<string[]>>;
  onAddPet: () => void;
}

export function ReminderPetSelector({
  styles,
  colors,
  pets,
  selectedPetIds,
  setSelectedPetIds,
  onAddPet,
}: ReminderPetSelectorProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{I18n.t("reminders.pet")}</Text>
      {pets.length === 0 ? (
        <View style={styles.noPetsContainer}>
          <Ionicons
            name="paw"
            size={48}
            color={colors.accent}
            style={styles.noPetsIcon}
          />
          <Text style={styles.noPetsText}>
            {I18n.t("pets.noPetsAdded")}
          </Text>
          <Text style={styles.noPetsSubtext}>
            {I18n.t("reminders.emptyStates.noPetsDescription")}
          </Text>
          <Button
            title={I18n.t("pets.addPet")}
            onPress={onAddPet}
            style={styles.addPetButton}
          />
        </View>
      ) : (
        <View style={styles.petSelector}>
          {pets.map((pet) => (
            <TouchableOpacity
              key={pet.id}
              style={[
                styles.petOption,
                selectedPetIds.includes(pet.id) && styles.petOptionSelected,
              ]}
              onPress={() => {
                setSelectedPetIds(prev =>
                  prev.includes(pet.id)
                    ? prev.filter(id => id !== pet.id)
                    : [...prev, pet.id]
                );
              }}
            >
              <Text
                style={[
                  styles.petOptionText,
                  selectedPetIds.includes(pet.id) &&
                    styles.petOptionTextSelected,
                ]}
              >
                {pet.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}
