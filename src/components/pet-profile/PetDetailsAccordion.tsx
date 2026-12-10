import { Accordion } from "@/src/components/Accordion";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import { Pet } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface PetDetailsAccordionProps {
  pet: Pet;
}

interface InfoRowProps {
  label: string;
  value?: string | number;
  multiline?: boolean;
  isPhone?: boolean;
}

function InfoRow({
  label,
  value,
  multiline = false,
  isPhone = false,
}: InfoRowProps) {
  const { colors } = useSafeTheme();
  const styles = createStyles(colors);
  
  if (!value) return null;

  const handlePhonePress = () => {
    if (isPhone && value) {
      const phoneNumber = value.toString().replace(/\D/g, "");
      Linking.openURL(`tel:${phoneNumber}`);
    }
  };

  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      {isPhone ? (
        <TouchableOpacity
          onPress={handlePhonePress}
          style={styles.phoneContainer}
        >
          <Ionicons
            name="call"
            size={16}
            color={colors.primary}
            style={styles.phoneIcon}
          />
          <Text
            style={[
              styles.infoValue,
              styles.phoneValue,
              multiline && styles.infoValueMultiline,
            ]}
          >
            {value}
          </Text>
        </TouchableOpacity>
      ) : (
        <Text
          style={[styles.infoValue, multiline && styles.infoValueMultiline]}
        >
          {value}
        </Text>
      )}
    </View>
  );
}

export function PetDetailsAccordion({ pet }: PetDetailsAccordionProps) {
  const { colors } = useSafeTheme();
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);
  
  const formatDate = (date?: Date): string => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const styles = createStyles(colors);

  return (
    <Accordion
      title={I18n.t('pets.petDetails')}
      icon="information-circle-outline"
      defaultOpen={false}
    >
      {/* Basic Information */}
      {pet.dateOfBirth && (
        <View style={styles.detailSection}>
          <Text style={styles.detailSectionTitle}>{I18n.t('pets.profile.basicInformation')}</Text>
          <InfoRow
            label={I18n.t('pets.profile.birthDate')}
            value={formatDate(pet.dateOfBirth)}
          />
          {pet.gender && (
            <InfoRow
              label={I18n.t('pets.profile.gender')}
              value={I18n.t(`pets.gender.${pet.gender}`) || pet.gender}
            />
          )}
        </View>
      )}

      {/* Physical Details */}
      {(pet.weight ||
        pet.color ||
        pet.markings ||
        pet.microchipNumber) && (
        <View style={styles.detailSection}>
          <Text style={styles.detailSectionTitle}>{I18n.t('pets.profile.physicalDetails')}</Text>
          {pet.weight && (
            <InfoRow
              label={I18n.t('pets.profile.weight')}
              value={`${pet.weight} ${I18n.t(`pets.weight.${pet.weightUnit || "lbs"}`)}`}
            />
          )}
          <InfoRow label={I18n.t('pets.color')} value={pet.color} />
          <InfoRow label={I18n.t('pets.profile.markings')} value={pet.markings} multiline />
          <InfoRow label={I18n.t('pets.profile.microchip')} value={pet.microchipNumber} />
        </View>
      )}

      {/* Emergency Contact */}
      {(pet.emergencyContactName ||
        pet.emergencyContactPhone ||
        pet.emergencyContactRelation) && (
        <View style={styles.detailSection}>
          <Text style={styles.detailSectionTitle}>{I18n.t('pets.profile.emergencyContact')}</Text>
          <InfoRow label={I18n.t('pets.profile.name')} value={pet.emergencyContactName} />
          <InfoRow
            label={I18n.t('pets.profile.phone')}
            value={pet.emergencyContactPhone}
            isPhone={true}
          />
          <InfoRow
            label={I18n.t('pets.profile.relationship')}
            value={pet.emergencyContactRelation}
          />
        </View>
      )}

      {/* Health Information */}
      {(pet.allergies || pet.medications || pet.specialNeeds) && (
        <View style={styles.detailSection}>
          <Text style={styles.detailSectionTitle}>
            {I18n.t('pets.profile.healthInformation')}
          </Text>
          <InfoRow label={I18n.t('pets.profile.allergies')} value={pet.allergies} multiline />
          <InfoRow
            label={I18n.t('pets.profile.currentMedications')}
            value={pet.medications}
            multiline
          />
          <InfoRow
            label={I18n.t('pets.profile.specialNeeds')}
            value={pet.specialNeeds}
            multiline
          />
        </View>
      )}

      {/* Additional Notes */}
      {pet.notes && (
        <View style={styles.detailSection}>
          <Text style={styles.detailSectionTitle}>{I18n.t('pets.profile.additionalNotes')}</Text>
          <InfoRow label={I18n.t('pets.profile.notes')} value={pet.notes} multiline />
        </View>
      )}
    </Accordion>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  detailSection: {
    marginBottom: 20,
  },
  detailSectionTitle: {
    ...typography.styles.label,
    color: colors.secondary,
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.buttonSecondary,
  },
  infoLabel: {
    ...typography.styles.caption,
    fontFamily: typography.body.semiBold,
    color: colors.secondary,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    fontFamily: typography.body.regular,
    color: colors.text,
    lineHeight: 20,
  },
  infoValueMultiline: {
    lineHeight: 22,
  },
  phoneContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  phoneIcon: {
    marginRight: 6,
  },
  phoneValue: {
    color: colors.text,
    textDecorationLine: "underline",
  },
});