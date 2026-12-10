import { Input } from "@/src/components/Input";
import { NativeDatePicker } from "@/src/components/NativeDatePicker";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import { Pet } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';
import {
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface BasicInformationStepProps {
  // Pet data
  name: string;
  setName: (value: string) => void;
  species: Pet["species"];
  setSpecies: (value: Pet["species"]) => void;
  customSpecies: string;
  setCustomSpecies: (value: string) => void;
  breed: string;
  setBreed: (value: string) => void;
  dateOfBirth?: Date;
  setDateOfBirth: (value: Date | undefined) => void;
  ageInputMode: "birthday" | "manual";
  setAgeInputMode: (value: "birthday" | "manual") => void;
  manualAgeYears: string;
  setManualAgeYears: (value: string) => void;
  manualAgeMonths: string;
  setManualAgeMonths: (value: string) => void;
  gender: Pet["gender"];
  setGender: (value: Pet["gender"]) => void;
  photoUri?: string;
  onPhotoUpload: () => void;

  // Modal states
  showSpeciesModal: boolean;
  setShowSpeciesModal: (value: boolean) => void;
  showDatePicker: boolean;
  setShowDatePicker: (value: boolean) => void;
}

const SPECIES_OPTIONS = [
  { id: "dog", labelKey: "pets.species.dog" },
  { id: "cat", labelKey: "pets.species.cat" },
  { id: "bird", labelKey: "pets.species.bird" },
  { id: "rabbit", labelKey: "pets.species.rabbit" },
  { id: "fish", labelKey: "pets.species.fish" },
  { id: "reptile", labelKey: "pets.species.reptile" },
  { id: "other", labelKey: "pets.species.other" },
] as const;

const GENDER_OPTIONS = [
  { id: "male", labelKey: "pets.gender.male" },
  { id: "female", labelKey: "pets.gender.female" },
  { id: "unknown", labelKey: "pets.gender.unknown" },
] as const;

export function BasicInformationStep({
  name,
  setName,
  species,
  setSpecies,
  customSpecies,
  setCustomSpecies,
  breed,
  setBreed,
  dateOfBirth,
  setDateOfBirth,
  ageInputMode,
  setAgeInputMode,
  manualAgeYears,
  setManualAgeYears,
  manualAgeMonths,
  setManualAgeMonths,
  gender,
  setGender,
  photoUri,
  onPhotoUpload,
  showSpeciesModal,
  setShowSpeciesModal,
  showDatePicker,
  setShowDatePicker,
}: BasicInformationStepProps) {
  const { colors } = useSafeTheme();
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const renderSpeciesModal = () => {
    if (!showSpeciesModal) return null;

    return (
      <Modal visible={showSpeciesModal} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowSpeciesModal(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowSpeciesModal(false)}>
                <Text style={styles.modalCancel}>{I18n.t("common.cancel")}</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{I18n.t("pets.form.selectSpecies")}</Text>
              <View style={{ width: 60 }} />
            </View>

            <View style={styles.modalContent}>
              {SPECIES_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.modalOption,
                    species === option.id && styles.modalOptionSelected,
                  ]}
                  onPress={() => {
                    setSpecies(option.id as Pet["species"]);
                    if (option.id !== "other") {
                      setCustomSpecies(""); // Clear custom species if not "other"
                    }
                    setShowSpeciesModal(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      species === option.id && styles.modalOptionTextSelected,
                    ]}
                  >
                    {I18n.t(option.labelKey)}
                  </Text>
                  {species === option.id && (
                    <Ionicons
                      name="checkmark"
                      size={20}
                      color={colors.buttonPrimary}
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    );
  };

  const styles = createStyles(colors);

  return (
    <View style={styles.section}>
      {/* Photo Upload */}
      <View style={styles.fieldContainer}>
        <TouchableOpacity
          style={styles.photoUploadContainer}
          onPress={onPhotoUpload}
        >
          {photoUri ? (
            <View style={styles.photoPreviewContainer}>
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
              <View style={styles.photoEditOverlay}>
                <Ionicons name="camera" size={20} color="#FFFFFF" />
              </View>
            </View>
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons name="camera" size={32} color={colors.textSecondary} />
              <Text style={styles.photoPlaceholderText}>{I18n.t("pets.form.addPhoto")}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <Input
        label={I18n.t("pets.form.petName")}
        placeholder={I18n.t("pets.form.petNamePlaceholder")}
        value={name}
        onChangeText={setName}
      />

      <Input
        label={I18n.t("pets.form.breed")}
        placeholder={I18n.t("pets.form.breedPlaceholder")}
        value={breed}
        onChangeText={setBreed}
      />

      {/* Species Selector */}
      <View style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>{I18n.t("pets.form.species")}</Text>
        <TouchableOpacity
          style={styles.speciesSelector}
          onPress={() => setShowSpeciesModal(true)}
        >
          <Text style={styles.speciesSelectorText}>
            {species && SPECIES_OPTIONS.find((option) => option.id === species)
              ? I18n.t(SPECIES_OPTIONS.find((option) => option.id === species)!.labelKey)
              : I18n.t("pets.form.selectSpecies")}
          </Text>
          <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {species === "other" && (
        <Input
          label={I18n.t("pets.form.customSpecies")}
          placeholder={I18n.t("pets.form.customSpeciesPlaceholder")}
          value={customSpecies}
          onChangeText={setCustomSpecies}
        />
      )}

      {/* Age Information */}
      <View style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>{I18n.t("pets.form.ageInformation")}</Text>

        {/* Age Input Mode Toggle */}
        <View style={styles.ageToggleContainer}>
          <TouchableOpacity
            style={[
              styles.ageToggleOption,
              ageInputMode === "birthday" && styles.ageToggleOptionSelected,
            ]}
            onPress={() => setAgeInputMode("birthday")}
          >
            <Ionicons
              name="calendar-outline"
              size={16}
              color={
                ageInputMode === "birthday" ? colors.textInverse : colors.textSecondary
              }
            />
            <Text
              style={[
                styles.ageToggleText,
                ageInputMode === "birthday" && styles.ageToggleTextSelected,
              ]}
            >
              {I18n.t("pets.form.birthday")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.ageToggleOption,
              ageInputMode === "manual" && styles.ageToggleOptionSelected,
            ]}
            onPress={() => setAgeInputMode("manual")}
          >
            <Ionicons
              name="time-outline"
              size={16}
              color={
                ageInputMode === "manual" ? colors.textInverse : colors.textSecondary
              }
            />
            <Text
              style={[
                styles.ageToggleText,
                ageInputMode === "manual" && styles.ageToggleTextSelected,
              ]}
            >
              {I18n.t("pets.form.manualAge")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Age Input Based on Mode */}
        {ageInputMode === "birthday" ? (
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons
              name="calendar-outline"
              size={20}
              color={colors.textSecondary}
            />
            <Text style={styles.dateButtonText}>
              {dateOfBirth ? formatDate(dateOfBirth) : I18n.t("pets.form.selectBirthday")}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.manualAgeContainer}>
            <View style={styles.ageInputField}>
              <Input
                label={I18n.t("pets.form.years")}
                placeholder="0"
                value={manualAgeYears}
                onChangeText={setManualAgeYears}
                keyboardType="number-pad"
              />
            </View>
            <View style={styles.ageInputField}>
              <Input
                label={I18n.t("pets.form.months")}
                placeholder="0"
                value={manualAgeMonths}
                onChangeText={setManualAgeMonths}
                keyboardType="number-pad"
              />
            </View>
          </View>
        )}
      </View>

      {/* Gender */}
      <View style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>{I18n.t("pets.form.gender")}</Text>
        <View style={styles.genderContainer}>
          {GENDER_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.genderOption,
                gender === option.id && styles.genderOptionSelected,
              ]}
              onPress={() => setGender(option.id as Pet["gender"])}
            >
              <Text
                style={[
                  styles.genderOptionText,
                  gender === option.id && styles.genderOptionTextSelected,
                ]}
              >
                {I18n.t(option.labelKey)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {renderSpeciesModal()}

      {/* Native Date Picker */}
      <NativeDatePicker
        visible={showDatePicker}
        value={dateOfBirth || new Date()}
        mode="date"
        title={I18n.t("pets.form.selectBirthday")}
        maximumDate={new Date()}
        onConfirm={(date) => {
          setDateOfBirth(date);
          setShowDatePicker(false);
        }}
        onCancel={() => setShowDatePicker(false)}
      />
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  section: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    ...typography.styles.body,
    fontFamily: typography.body.semiBold,
    color: colors.text,
    marginBottom: 12,
  },
  photoUploadContainer: {
    alignItems: "center",
    marginBottom: 8,
  },
  photoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.backgroundSecondary,
  },
  photoPlaceholderText: {
    ...typography.styles.bodySmall,
    color: colors.textSecondary,
    marginTop: 8,
  },
  photoPreviewContainer: {
    position: "relative",
  },
  photoPreview: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  photoEditOverlay: {
    position: "absolute",
    bottom: 8,
    right: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  speciesSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  speciesSelectorText: {
    ...typography.styles.body,
    color: colors.text,
  },
  ageToggleContainer: {
    flexDirection: "row",
    marginBottom: 12,
    gap: 8,
  },
  ageToggleOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.background,
    gap: 6,
  },
  ageToggleOptionSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  ageToggleText: {
    ...typography.styles.bodySmall,
    color: colors.textSecondary,
  },
  ageToggleTextSelected: {
    color: colors.textOnAccent,
    fontFamily: typography.body.semiBold,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  dateButtonText: {
    marginLeft: 8,
    ...typography.styles.body,
    color: colors.text,
  },
  manualAgeContainer: {
    flexDirection: "row",
    gap: 12,
  },
  ageInputField: {
    flex: 1,
  },
  genderContainer: {
    flexDirection: "row",
    gap: 8,
  },
  genderOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.background,
    alignItems: "center",
  },
  genderOptionSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  genderOptionText: {
    ...typography.styles.bodySmall,
    color: colors.textSecondary,
  },
  genderOptionTextSelected: {
    color: colors.textOnAccent,
    fontFamily: typography.body.semiBold,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalCancel: {
    ...typography.styles.body,
    color: colors.textSecondary,
  },
  modalTitle: {
    ...typography.styles.h4,
    color: colors.text,
  },
  modalContent: {
    paddingVertical: 8,
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.buttonSecondary,
  },
  modalOptionSelected: {
    backgroundColor: colors.accent + "20", // 20% opacity
  },
  modalOptionText: {
    ...typography.styles.body,
    color: colors.text,
  },
  modalOptionTextSelected: {
    fontFamily: typography.body.semiBold,
    color: colors.text,
  },
});
