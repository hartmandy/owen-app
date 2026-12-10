import { Accordion } from "@/src/components/Accordion";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { Pet } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Linking, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface VeterinarianAccordionProps {
  pet: Pet;
}

export function VeterinarianAccordion({ pet }: VeterinarianAccordionProps) {
  const { colors } = useSafeTheme();
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  if (!pet.veterinarianName && !pet.veterinarianPhone && !pet.veterinarianAddress) {
    return null;
  }

  const handlePhonePress = () => {
    if (pet.veterinarianPhone) {
      const phoneNumber = pet.veterinarianPhone.replace(/\D/g, "");
      Linking.openURL(`tel:${phoneNumber}`);
    }
  };

  const handleAddressPress = () => {
    if (pet.veterinarianAddress) {
      const encodedAddress = encodeURIComponent(pet.veterinarianAddress);
      const mapsUrl =
        Platform.OS === "ios"
          ? `maps://maps.apple.com/?q=${encodedAddress}`
          : `geo:0,0?q=${encodedAddress}`;
      Linking.openURL(mapsUrl).catch(() => {
        // Fallback to web maps if native apps fail
        Linking.openURL(`https://maps.google.com/?q=${encodedAddress}`);
      });
    }
  };

  const styles = createStyles(colors);

  return (
    <Accordion
      title={I18n.t("pets.veterinarian.title")}
      icon="medical-outline"
      defaultOpen={false}
    >
      <View style={styles.vetDetailsContainer}>
        {pet.veterinarianName && (
          <View style={styles.vetDetailRow}>
            <View style={styles.vetDetailIconContainer}>
              <Ionicons
                name="person-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.vetDetailContent}>
              <Text style={styles.vetDetailLabel}>{I18n.t("pets.veterinarian.name")}</Text>
              <Text style={styles.vetDetailValue}>
                {pet.veterinarianName}
              </Text>
            </View>
          </View>
        )}

        {pet.veterinarianPhone && (
          <TouchableOpacity
            style={styles.vetDetailRow}
            onPress={handlePhonePress}
          >
            <View style={styles.vetDetailIconContainer}>
              <Ionicons
                name="call-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.vetDetailContent}>
              <Text style={styles.vetDetailLabel}>{I18n.t("pets.veterinarian.phone")}</Text>
              <Text
                style={[styles.vetDetailValue, styles.vetPhoneValue]}
              >
                {pet.veterinarianPhone}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={colors.secondary}
            />
          </TouchableOpacity>
        )}

        {pet.veterinarianAddress && (
          <TouchableOpacity
            style={styles.vetDetailRow}
            onPress={handleAddressPress}
          >
            <View style={styles.vetDetailIconContainer}>
              <Ionicons
                name="location-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.vetDetailContent}>
              <Text style={styles.vetDetailLabel}>{I18n.t("pets.veterinarian.address")}</Text>
              <Text
                style={[styles.vetDetailValue, styles.vetAddressValue]}
                numberOfLines={2}
              >
                {pet.veterinarianAddress}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={colors.secondary}
            />
          </TouchableOpacity>
        )}

        <View style={styles.vetActionsContainer}>
          <TouchableOpacity
            style={styles.vetActionButton}
            onPress={handlePhonePress}
            disabled={!pet.veterinarianPhone}
          >
            <Ionicons
              name="call"
              size={18}
              color={
                pet.veterinarianPhone ? colors.textInverse : colors.textTertiary
              }
            />
            <Text
              style={[
                styles.vetActionButtonText,
                !pet.veterinarianPhone &&
                  styles.vetActionButtonTextDisabled,
              ]}
            >
              {I18n.t("pets.veterinarian.call")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.vetActionButton}
            onPress={handleAddressPress}
            disabled={!pet.veterinarianAddress}
          >
            <Ionicons
              name="navigate"
              size={18}
              color={
                pet.veterinarianAddress
                  ? colors.textInverse
                  : colors.textTertiary
              }
            />
            <Text
              style={[
                styles.vetActionButtonText,
                !pet.veterinarianAddress &&
                  styles.vetActionButtonTextDisabled,
              ]}
            >
              {I18n.t("pets.veterinarian.directions")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Accordion>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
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
    color: colors.info,
  },
  vetAddressValue: {
    lineHeight: 20,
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
    backgroundColor: colors.buttonPrimary,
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