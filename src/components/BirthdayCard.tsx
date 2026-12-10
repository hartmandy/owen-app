import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n, { languageChangeEmitter } from "@/src/i18n/i18n";
import { Pet } from "@/src/types";
import { getSpeciesIcon } from "@/src/utils/petUtils";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

interface BirthdayCardProps {
  pet: Pet;
  birthdayDate: Date;
  age: number;
  daysUntil: number;
}

export function BirthdayCard({ pet, age, daysUntil }: BirthdayCardProps) {
  const { colors } = useSafeTheme();
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  const formatDaysUntil = (days: number) => {
    if (days === 0) return I18n.t("birthday.today");
    if (days === 1) return I18n.t("birthday.tomorrow");
    return I18n.t("birthday.daysFormat", { days });
  };

  const getBirthdayMessage = (days: number, age: number) => {
    if (days === 0) {
      return I18n.t("birthday.turningToday", { name: pet.name, age });
    }
    return I18n.t("birthday.turnsIn", {
      name: pet.name,
      age,
      timeFormat: formatDaysUntil(days),
    });
  };

  const styles = getStyles(colors);

  const getCardStyles = () => {
    if (daysUntil === 0) {
      return [styles.card, styles.todayCard];
    }
    return [styles.card, styles.upcomingCard];
  };

  const getIconStyles = () => {
    if (daysUntil === 0) {
      return [styles.iconContainer, styles.todayIconContainer];
    }
    return [styles.iconContainer, styles.upcomingIconContainer];
  };

  return (
    <View style={getCardStyles()}>
      <View style={styles.header}>
        <View style={getIconStyles()}>
          <Ionicons
            name={getSpeciesIcon(pet.species)}
            size={20}
            color={daysUntil === 0 ? colors.white : colors.primary}
          />
        </View>
        <View style={styles.petInfo}>
          <Text
            style={[styles.petName, daysUntil === 0 && styles.todayPetName]}
          >
            {pet.name}
          </Text>
          <Text
            style={[
              styles.birthdayMessage,
              daysUntil === 0 && styles.todayBirthdayMessage,
            ]}
          >
            {getBirthdayMessage(daysUntil, age)}
          </Text>
        </View>
        <View style={styles.birthday}>
          {daysUntil === 0 ? (
            <View style={styles.todayGiftContainer}></View>
          ) : (
            <View style={styles.upcomingGiftContainer}>
              <Ionicons
                name="calendar-outline"
                size={24}
                color={colors.accent}
              />
              <View style={styles.daysCounter}>
                <Text style={styles.daysCounterText}>{daysUntil}</Text>
              </View>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const getStyles = (colors: any) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 1,
      },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    todayCard: {
      borderColor: colors.success,
      borderWidth: 2,
      backgroundColor: colors.successBackground,
      shadowColor: colors.success,
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 4,
    },
    upcomingCard: {
      borderColor: colors.accent,
      borderWidth: 1.5,
      backgroundColor: colors.cardBackground,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 8,
    },
    iconContainer: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.buttonSecondary,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    todayIconContainer: {
      backgroundColor: colors.success,
    },
    upcomingIconContainer: {
      backgroundColor: colors.accent + "20", // 20% opacity
      borderWidth: 1,
      borderColor: colors.accent,
    },
    petInfo: {
      flex: 1,
    },
    petName: {
      ...typography.styles.body,
      fontFamily: typography.body.semiBold,
      color: colors.text,
      marginBottom: 2,
    },
    todayPetName: {
      color: colors.text,
      fontSize: 16,
    },
    birthdayMessage: {
      ...typography.styles.bodySmall,
      color: colors.textSecondary,
    },
    todayBirthdayMessage: {
      color: colors.textSecondary,
      fontFamily: typography.body.semiBold,
    },
    birthday: {
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
    },
    todayGiftContainer: {
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
    },
    todayBadge: {
      position: "absolute",
      top: -8,
      right: -8,
      fontSize: 12,
    },
    upcomingGiftContainer: {
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
    },
    daysCounter: {
      position: "absolute",
      top: -6,
      right: -6,
      backgroundColor: colors.accent,
      borderRadius: 10,
      width: 20,
      height: 20,
      alignItems: "center",
      justifyContent: "center",
    },
    daysCounterText: {
      ...typography.styles.caption,
      color: colors.white,
      fontSize: 10,
      fontFamily: typography.body.semiBold,
    },
  });
