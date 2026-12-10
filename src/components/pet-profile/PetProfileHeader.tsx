import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import { Pet } from "@/src/types";
import { getSpeciesIcon } from "@/src/utils/petUtils";
import formatAge from "@/src/utils/formatAge";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface PetProfileHeaderProps {
  pet: Pet;
}

export function PetProfileHeader({ pet }: PetProfileHeaderProps) {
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
    <View style={styles.profileHeader}>
      <View style={styles.photoContainer}>
        {pet.photoUri ? (
          <Image 
            source={{ uri: pet.photoUri }} 
            style={styles.petPhoto} 
          />
        ) : (
          <View style={styles.petPhotoPlaceholder}>
            <Ionicons
              name={getSpeciesIcon(pet.species) as any}
              size={40}
              color={colors.secondary}
            />
          </View>
        )}
      </View>

      <View style={styles.basicInfo}>
        <Text style={styles.petName}>{pet.name}</Text>
        <Text style={styles.petSpecies}>
          {pet.breed ? `${pet.breed} • ` : ""}
          {pet.species === "other" && pet.customSpecies
            ? pet.customSpecies.charAt(0).toUpperCase() + pet.customSpecies.slice(1)
            : I18n.t(`pets.species.${pet.species}`)}
        </Text>
        <Text style={styles.petAge}>{formatAge(pet.dateOfBirth)}</Text>
      </View>
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 24,
    backgroundColor: colors.background,
  },
  photoContainer: {
    marginRight: 20,
  },
  petPhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  petPhotoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.buttonSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  basicInfo: {
    flex: 1,
  },
  petName: {
    ...typography.styles.h2,
    color: colors.text,
    marginBottom: 4,
  },
  petSpecies: {
    ...typography.styles.body,
    color: colors.secondary,
    marginBottom: 4,
  },
  petAge: {
    ...typography.styles.bodySmall,
    color: colors.secondary,
  },
});