import { Button } from "@/src/components/Button";
import { BirthdayCard } from "@/src/components/BirthdayCard";
import { ReminderCard } from "@/src/components/ReminderCard";
import { useSafeTheme } from '@/src/contexts/SafeThemeContext';
import { typography } from "@/src/constants/typography";
import { useBirthdays } from "@/src/hooks/useBirthdays";
import { useReminderOperations } from "@/src/hooks/useReminderOperations";
import { usePetStore } from "@/src/store/usePetStore";
import { useUserStore } from "@/src/store/useUserStore";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import I18n from '@/src/i18n/i18n';
import { SafeAreaView } from "react-native-safe-area-context";

interface RemindersScreenProps {
  navigation: any;
  route?: {
    params?: {
      petId?: string;
    };
  };
}

export function RemindersScreen({ navigation, route }: RemindersScreenProps) {
  const { colors } = useSafeTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<"upcoming" | "history">(
    "upcoming"
  );

  const pets = usePetStore((state) => state.pets);
  const user = useUserStore((state) => state.user);
  const {
    loadReminders,
    completeReminder,
    uncompleteReminder,
    deleteReminder,
    getFilteredReminders,
    handleEditReminder,
  } = useReminderOperations();
  const { upcomingBirthdays, todaysBirthdays, loading: birthdaysLoading } = useBirthdays();

  // Only load reminders when user is available
  useEffect(() => {
    if (user?.id) {
      loadReminders();
    }
  }, [loadReminders, user?.id]);

  useFocusEffect(
    useCallback(() => {
      if (user?.id) {
        loadReminders();
      }
    }, [loadReminders, user?.id])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadReminders();
    setRefreshing(false);
  };

  let filteredReminders = getFilteredReminders(selectedFilter);
  
  // If petId is provided in route params, filter reminders for that specific pet
  const petId = route?.params?.petId;
  if (petId) {
    filteredReminders = filteredReminders.filter(reminder => 
      reminder.petId === petId || (reminder.petIds && reminder.petIds.includes(petId))
    );
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 50,
    },
    loadingText: {
      ...typography.styles.body,
      color: colors.secondary,
    },
    safeArea: {
      flex: 1,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
    headerTitle: {
      ...typography.styles.h2,
      color: colors.primary,
    },
    addButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    filterContainer: {
      flexDirection: "row",
      paddingHorizontal: 24,
      marginBottom: 16,
    },
    filterTab: {
      paddingVertical: 8,
      paddingHorizontal: 16,
      marginRight: 12,
      borderRadius: 20,
      backgroundColor: colors.backgroundTertiary,
    },
    filterTabActive: {
      backgroundColor: colors.accent,
    },
    filterTabText: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    filterTabTextActive: {
      color: colors.textOnAccent,
      fontFamily: typography.body.semiBold,
    },
    remindersList: {
      flex: 1,
    },
    remindersListContent: {
      paddingHorizontal: 24,
      paddingBottom: 100,
    },
    emptyState: {
      alignItems: "center",
      paddingVertical: 60,
      paddingHorizontal: 32,
    },
    emptyStateIcon: {
      width: 64,
      height: 64,
      opacity: 0.3,
    },
    emptyStateTitle: {
      ...typography.styles.h3,
      color: colors.primary,
      marginTop: 16,
      marginBottom: 8,
      textAlign: "center",
    },
    emptyStateDescription: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      textAlign: "center",
      lineHeight: 20,
      marginBottom: 24,
    },
    emptyStateButton: {
      paddingHorizontal: 32,
    },
    birthdaySection: {
      marginBottom: 24,
    },
    sectionTitle: {
      ...typography.styles.h3,
      color: colors.text,
      marginBottom: 16,
    },
  });

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{I18n.t("reminders.title")}</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate("CreateReminder")}
            style={styles.addButton}
          >
            <Ionicons name="add" size={24} color={colors.textOnAccent} />
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          {(["upcoming", "history"] as const).map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterTab,
                selectedFilter === filter && styles.filterTabActive,
              ]}
              onPress={() => setSelectedFilter(filter)}
            >
              <Text
                style={[
                  styles.filterTabText,
                  selectedFilter === filter && styles.filterTabTextActive,
                ]}
              >
                {I18n.t(`reminders.${filter}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Reminders List */}
        <ScrollView
          style={styles.remindersList}
          contentContainerStyle={styles.remindersListContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {/* Birthday Section - only show on upcoming tab */}
          {selectedFilter === "upcoming" && !birthdaysLoading && (todaysBirthdays.length > 0 || upcomingBirthdays.length > 0) && (
            <View style={styles.birthdaySection}>
              {/* Today's Birthdays */}
              {todaysBirthdays.map((birthday) => (
                <BirthdayCard
                  key={`today-${birthday.pet.id}`}
                  pet={birthday.pet}
                  birthdayDate={new Date()}
                  age={birthday.age}
                  daysUntil={0}
                />
              ))}
              
              {/* Upcoming Birthdays */}
              {upcomingBirthdays.slice(0, 3).map((birthday) => (
                <BirthdayCard
                  key={`upcoming-${birthday.pet.id}`}
                  pet={birthday.pet}
                  birthdayDate={birthday.birthdayDate}
                  age={birthday.age}
                  daysUntil={birthday.daysUntil}
                />
              ))}
            </View>
          )}

          {filteredReminders.length === 0 ? (
            <View style={styles.emptyState}>
              <Image
                source={require("@/assets/images/alert.png")}
                style={styles.emptyStateIcon}
                resizeMode="contain"
              />
              <Text style={styles.emptyStateTitle}>
                {selectedFilter === "history" 
                  ? I18n.t("reminders.noHistoryReminders")
                  : I18n.t(`reminders.no${selectedFilter.charAt(0).toUpperCase() + selectedFilter.slice(1)}Reminders`)}
              </Text>
              <Text style={styles.emptyStateDescription}>
                {selectedFilter === "history"
                  ? I18n.t("reminders.emptyStates.historyDescription")
                  : pets.length === 0
                  ? I18n.t("reminders.emptyStates.noPetsDescription")
                  : I18n.t("reminders.emptyStates.hasPetsDescription")}
              </Text>
              {selectedFilter !== "history" && pets.length > 0 && (
                <Button
                  title={I18n.t("reminders.createReminder")}
                  onPress={() => navigation.navigate("CreateReminder")}
                  style={styles.emptyStateButton}
                />
              )}
            </View>
          ) : (
            filteredReminders.map((reminder) => (
              <ReminderCard
                key={reminder.id}
                reminder={reminder}
                onComplete={completeReminder}
                onEdit={(reminder) => handleEditReminder(reminder, navigation)}
                onUncomplete={selectedFilter === "history" ? uncompleteReminder : undefined}
                onDelete={selectedFilter === "history" ? deleteReminder : undefined}
              />
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

