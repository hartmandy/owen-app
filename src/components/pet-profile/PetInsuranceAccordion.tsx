import { Accordion } from "@/src/components/Accordion";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n, { languageChangeEmitter } from "@/src/i18n/i18n";
import { Pet } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface PetInsuranceAccordionProps {
  pet: Pet;
}

export function PetInsuranceAccordion({ pet }: PetInsuranceAccordionProps) {
  const { colors } = useSafeTheme();
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  if (
    !pet.insuranceName &&
    !pet.insuranceNumber &&
    !pet.insurancePolicyNumber
  ) {
    return null;
  }

  const handlePhonePress = () => {
    if (pet.insuranceNumber) {
      const phoneNumber = pet.insuranceNumber.replace(/\D/g, "");
      Linking.openURL(`tel:${phoneNumber}`);
    }
  };

  const styles = createStyles(colors);

  return (
    <Accordion
      title={I18n.t("pets.insurance.title")}
      icon="shield-outline"
      defaultOpen={false}
    >
      <View style={styles.vetDetailsContainer}>
        {pet.insuranceName && (
          <View style={styles.vetDetailRow}>
            <View style={styles.vetDetailIconContainer}>
              <Ionicons
                name="business-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.vetDetailContent}>
              <Text style={styles.vetDetailLabel}>
                {I18n.t("pets.insurance.company")}
              </Text>
              <Text style={styles.vetDetailValue}>{pet.insuranceName}</Text>
            </View>
          </View>
        )}

        {pet.insuranceNumber && (
          <TouchableOpacity
            style={styles.vetDetailRow}
            onPress={handlePhonePress}
          >
            <View style={styles.vetDetailIconContainer}>
              <Ionicons name="call-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.vetDetailContent}>
              <Text style={styles.vetDetailLabel}>
                {I18n.t("pets.insurance.phone")}
              </Text>
              <Text style={[styles.vetDetailValue, styles.vetPhoneValue]}>
                {pet.insuranceNumber}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={colors.secondary}
            />
          </TouchableOpacity>
        )}

        {pet.insurancePolicyNumber && (
          <View style={styles.vetDetailRow}>
            <View style={styles.vetDetailIconContainer}>
              <Ionicons
                name="document-text-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.vetDetailContent}>
              <Text style={styles.vetDetailLabel}>
                {I18n.t("pets.insurance.policyNumber")}
              </Text>
              <Text style={styles.vetDetailValue}>
                {pet.insurancePolicyNumber}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.vetActionsContainer}>
          <TouchableOpacity
            style={styles.vetActionButton}
            onPress={handlePhonePress}
            disabled={!pet.insuranceNumber}
          >
            <Ionicons
              name="call"
              size={18}
              color={
                pet.insuranceNumber ? colors.textInverse : colors.textTertiary
              }
            />
            <Text
              style={[
                styles.vetActionButtonText,
                !pet.insuranceNumber && styles.vetActionButtonTextDisabled,
              ]}
            >
              {I18n.t("pets.insurance.callInsurance")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Accordion>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    vetDetailsContainer: {
      paddingVertical: 8,
    },
    vetDetailRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 4,
      borderRadius: 8,
      marginBottom: 4,
    },
    vetDetailIconContainer: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.buttonSecondary,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    vetDetailContent: {
      flex: 1,
    },
    vetDetailLabel: {
      fontSize: 13,
      color: colors.secondary,
      marginBottom: 2,
    },
    vetDetailValue: {
      fontSize: 15,
      color: colors.text,
      fontWeight: "500",
    },
    vetPhoneValue: {
      color: "#3B82F6",
    },
    vetActionsContainer: {
      flexDirection: "row",
      gap: 12,
      marginTop: 16,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.buttonSecondary,
    },
    vetActionButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      backgroundColor: colors.primary,
      borderRadius: 8,
      gap: 6,
    },
    vetActionButtonText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.textInverse,
    },
    vetActionButtonTextDisabled: {
      color: colors.textTertiary,
    },
  });
