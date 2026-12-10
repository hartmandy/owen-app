import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import { Pet } from "@/src/types";
import formatAge from "@/src/utils/formatAge";
import { generatePetCardLabel } from "@/src/utils/accessibilityUtils";
import { getSpeciesIcon } from "@/src/utils/petUtils";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface PetCardProps {
  pet: Pet;
  onPress: () => void;
  onEdit: () => void;
}

export function PetCard({ pet, onPress, onEdit }: PetCardProps) {
  const { colors } = useSafeTheme();
  const [, forceUpdate] = useState({});

  const styles = StyleSheet.create({
    petCard: {
      backgroundColor: colors.background,
      borderRadius: 12,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.borderLight,
      overflow: "hidden",
    },
    petCardHeader: {
      flexDirection: "row",
      padding: 16,
      alignItems: "center",
    },
    petPhotoContainer: {
      marginRight: 16,
    },
    petPhoto: {
      width: 60,
      height: 60,
      borderRadius: 30,
    },
    petPhotoPlaceholder: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.backgroundTertiary,
      alignItems: "center",
      justifyContent: "center",
    },
    petInfo: {
      flex: 1,
    },
    petName: {
      ...typography.styles.h4,
      color: colors.primary,
      marginBottom: 4,
    },
    petDetails: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      marginBottom: 2,
    },
    petAge: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    editButton: {
      padding: 8,
    },
    petAlerts: {
      flexDirection: "row",
      paddingHorizontal: 16,
      paddingBottom: 16,
      gap: 8,
    },
    alertBadge: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      backgroundColor: colors.backgroundTertiary,
      gap: 4,
    },
    alertText: {
      ...typography.styles.caption,
      color: colors.secondary,
    },
  });

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  return (
    <TouchableOpacity 
      style={styles.petCard} 
      onPress={onPress}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={generatePetCardLabel(
        pet.name,
        I18n.t(`pets.species.${pet.species}`),
        pet.breed,
        formatAge(pet.dateOfBirth)
      )}
      accessibilityHint={`View ${pet.name}'s profile and details`}
    >
      <View style={styles.petCardHeader}>
        <View style={styles.petPhotoContainer}>
          {pet.photoUri ? (
            <Image 
              source={{ uri: pet.photoUri }} 
              style={styles.petPhoto} 
            />
          ) : (
            <View style={styles.petPhotoPlaceholder}>
              <Ionicons
                name={getSpeciesIcon(pet.species) as any}
                size={24}
                color={colors.secondary}
              />
            </View>
          )}
        </View>

        <View style={styles.petInfo}>
          <Text style={styles.petName}>{pet.name}</Text>
          <Text style={styles.petDetails}>
            {pet.breed ? `${pet.breed} • ` : ""}
            {I18n.t(`pets.species.${pet.species}`)}
          </Text>
          <Text style={styles.petAge}>
            {formatAge(pet.dateOfBirth)}
            {pet.weight && ` • ${pet.weight} ${pet.weightUnit || "lbs"}`}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${pet.name}'s information`}
          accessibilityHint="Opens pet editing options"
        >
          <Ionicons
            name="ellipsis-horizontal"
            size={20}
            color={colors.secondary}
          />
        </TouchableOpacity>
      </View>

      {(pet.allergies || pet.medications || pet.specialNeeds) && (
        <View style={styles.petAlerts}>
          {pet.allergies && (
            <View style={styles.alertBadge}>
              <Ionicons name="warning" size={12} color={colors.error} />
              <Text style={styles.alertText}>{I18n.t("pets.alerts.allergies")}</Text>
            </View>
          )}
          {pet.medications && (
            <View style={styles.alertBadge}>
              <Ionicons
                name="medical"
                size={12}
                color={colors.reminderMedication}
              />
              <Text style={styles.alertText}>{I18n.t("pets.alerts.medication")}</Text>
            </View>
          )}
          {pet.specialNeeds && (
            <View style={styles.alertBadge}>
              <Ionicons
                name="heart"
                size={12}
                color={colors.reminderGrooming}
              />
              <Text style={styles.alertText}>{I18n.t("pets.alerts.specialCare")}</Text>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

