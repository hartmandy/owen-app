import I18n from "@/src/i18n/i18n";
import { AddEditPetScreenStyles } from "@/src/screens/pets/AddEditPetScreen.styles";
import { ThemeColors } from "@/src/types/theme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface AddEditPetHeaderProps {
  styles: AddEditPetScreenStyles;
  colors: ThemeColors;
  isEditMode: boolean;
  onBack: () => void;
  onDeletePress: () => void;
}

export function AddEditPetHeader({
  styles,
  colors,
  isEditMode,
  onBack,
  onDeletePress,
}: AddEditPetHeaderProps) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color={colors.primary} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>
        {isEditMode ? I18n.t("pets.editPet") : I18n.t("pets.addPet")}
      </Text>
      {isEditMode ? (
        <TouchableOpacity
          onPress={onDeletePress}
          style={styles.deleteButton}
        >
          <Ionicons name="trash-outline" size={24} color="#e74c3c" />
        </TouchableOpacity>
      ) : (
        <View style={{ width: 24 }} />
      )}
    </View>
  );
}
