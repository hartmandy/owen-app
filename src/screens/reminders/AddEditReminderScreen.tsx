import { Button } from "@/src/components/Button";
import { Input } from "@/src/components/Input";
import { NativeDatePicker } from "@/src/components/NativeDatePicker";
import { PawLoadingIndicator } from "@/src/components/PawLoadingIndicator";
import { PaywallModal } from "@/src/components/PaywallModal";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n from "@/src/i18n/i18n";
import { dataService } from "@/src/services/dataService";
import { reminderService } from "@/src/services/reminderService";
import { userLimitsService } from "@/src/services/userLimitsService";
import { usePetStore } from "@/src/store/usePetStore";
import { useUserStore } from "@/src/store/useUserStore";
import { Reminder } from "@/src/types";
import { getResponsiveButtonGrid } from "@/src/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface AddEditReminderScreenProps {
  navigation: any;
  route: any;
}

// Helper functions for translated constants
const getReminderTypes = () =>
  [
    {
      id: "vet_appointment",
      label: I18n.t("reminders.types.vetAppointment"),
      icon: "medical",
    },
    {
      id: "medication",
      label: I18n.t("reminders.types.medication"),
      icon: "medical-outline",
    },
    { id: "flea_tick", label: I18n.t("reminders.types.fleaTick"), icon: "bug" },
    { id: "grooming", label: I18n.t("reminders.types.grooming"), icon: "cut" },
    {
      id: "vaccination",
      label: I18n.t("reminders.types.vaccination"),
      icon: "shield-checkmark",
    },
    {
      id: "other",
      label: I18n.t("reminders.types.other"),
      icon: "ellipsis-horizontal",
    },
  ] as const;

const getRecurringOptions = () =>
  [
    { id: "none", label: I18n.t("reminders.frequencies.oneTime") },
    { id: "daily", label: I18n.t("reminders.frequencies.daily") },
    { id: "weekly", label: I18n.t("reminders.frequencies.weekly") },
    { id: "monthly", label: I18n.t("reminders.frequencies.monthly") },
    { id: "yearly", label: I18n.t("reminders.frequencies.yearly") },
    { id: "custom", label: I18n.t("reminders.frequencies.custom") },
  ] as const;

const getReminderTimeOptions = () =>
  [
    {
      id: "none",
      label: I18n.t("reminders.reminderTime.atEventTime"),
      value: null,
    },
    {
      id: "15_min",
      label: I18n.t("reminders.reminderTime.fifteenMinutes"),
      value: 15,
    },
    {
      id: "30_min",
      label: I18n.t("reminders.reminderTime.thirtyMinutes"),
      value: 30,
    },
    {
      id: "1_hour",
      label: I18n.t("reminders.reminderTime.oneHour"),
      value: 60,
    },
    {
      id: "2_hours",
      label: I18n.t("reminders.reminderTime.twoHours"),
      value: 120,
    },
    {
      id: "1_day",
      label: I18n.t("reminders.reminderTime.oneDay"),
      value: 1440,
    },
    {
      id: "2_days",
      label: I18n.t("reminders.reminderTime.twoDays"),
      value: 2880,
    },
    {
      id: "1_week",
      label: I18n.t("reminders.reminderTime.oneWeek"),
      value: 10080,
    },
  ] as const;

export function AddEditReminderScreen({
  navigation,
  route,
}: AddEditReminderScreenProps) {
  const { colors } = useSafeTheme();
  const pets = usePetStore((state) => state.pets);
  const selectedPet = usePetStore((state) => state.selectedPet);
  const setSelectedPet = usePetStore((state) => state.setSelectedPet);
  const user = useUserStore((state) => state.user);

  // Memoize translated constants to prevent infinite re-renders
  const REMINDER_TYPES = React.useMemo(() => getReminderTypes(), []);
  const RECURRING_OPTIONS = React.useMemo(() => getRecurringOptions(), []);
  const REMINDER_TIME_OPTIONS = React.useMemo(
    () => getReminderTimeOptions(),
    []
  );

  // Determine if we're editing (has reminderId) or creating (no reminderId)
  const reminderId = route.params?.reminderId;
  const isEditing = !!reminderId;
  const previousRoute = route.params?.previousRoute;

  // Helper to navigate back properly, handling cross-tab navigation
  const navigateBack = () => {
    const parent = navigation.getParent();
    const state = parent?.getState();
    const remindersRoute = state?.routes?.find((r: any) => r.name === 'Reminders');

    // If the Reminders stack only has this screen, navigate to RemindersList to prevent form persistence
    if (remindersRoute?.state?.routes?.length === 1) {
      navigation.navigate('RemindersList');
    } else {
      navigation.goBack();
    }
  };

  const [existingReminder, setExistingReminder] = useState<
    Reminder | undefined
  >(undefined);
  const [loading, setLoading] = useState(isEditing);
  const [responsiveGrid, setResponsiveGrid] = useState(
    getResponsiveButtonGrid()
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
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
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: {
      ...typography.styles.h4,
      color: colors.text,
    },
    keyboardView: {
      flex: 1,
    },
    scrollContent: {
      paddingVertical: 24,
    },
    section: {
      marginBottom: 24,
      paddingHorizontal: 24,
    },
    sectionTitle: {
      ...typography.styles.body,
      fontFamily: typography.body.semiBold,
      color: colors.text,
      marginBottom: 16,
    },
    sectionSubtitle: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      marginBottom: 16,
    },
    petSelector: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    petOption: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    petOptionSelected: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    petOptionText: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    petOptionTextSelected: {
      color: colors.textOnAccent,
      fontFamily: typography.body.semiBold,
    },
    typeGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
    },
    typeOption: {
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },
    typeOptionSelected: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    typeOptionContent: {
      alignItems: "center",
      justifyContent: "center",
      flex: 1,
    },
    typeOptionText: {
      ...typography.styles.caption,
      color: colors.secondary,
      textAlign: "center",
      lineHeight: 16,
    },
    typeOptionTextSelected: {
      color: colors.textOnAccent,
      fontFamily: typography.body.semiBold,
    },
    dateTimeRow: {
      flexDirection: "row",
      gap: 12,
    },
    dateTimeButton: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      backgroundColor: colors.background,
      minHeight: 48,
    },
    dateButton: {
      flex: 2,
    },
    timeButton: {
      flex: 1,
    },
    dateTimeButtonText: {
      ...typography.styles.bodySmall,
      marginLeft: 8,
      color: colors.text,
      flex: 1,
      flexWrap: "wrap",
    },
    recurringOption: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      marginBottom: 8,
      borderRadius: 8,
    },
    recurringOptionSelected: {
      backgroundColor: colors.backgroundSecondary,
    },
    radioButton: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: colors.border,
      marginRight: 12,
    },
    radioButtonSelected: {
      borderColor: colors.accent,
      backgroundColor: colors.accent,
    },
    recurringOptionText: {
      ...typography.styles.bodySmall,
      color: colors.text,
    },
    customIntervalInput: {
      marginTop: 12,
    },
    saveButton: {
      marginHorizontal: 24,
      marginTop: 16,
    },
    noPetsContainer: {
      alignItems: "center",
      paddingVertical: 32,
      paddingHorizontal: 24,
    },
    noPetsIcon: {
      marginBottom: 16,
    },
    noPetsText: {
      ...typography.styles.h4,
      color: colors.text,
      marginBottom: 8,
    },
    noPetsSubtext: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
      textAlign: "center",
      marginBottom: 24,
    },
    addPetButton: {
      paddingHorizontal: 32,
    },
    reminderTimeOption: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      marginBottom: 8,
      borderRadius: 8,
    },
    reminderTimeOptionSelected: {
      backgroundColor: colors.backgroundSecondary,
    },
    reminderTimeOptionText: {
      ...typography.styles.bodySmall,
      color: colors.text,
    },
  });

  useEffect(() => {
    if (reminderId) {
      loadReminder();
    }
  }, [reminderId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", () => {
      setResponsiveGrid(getResponsiveButtonGrid());
    });

    return () => subscription?.remove();
  }, []);

  const loadReminder = async () => {
    try {
      // Always fetch fresh data from database to avoid stale store data
      // This is especially important on Android where store updates may have timing issues
      const reminder = await dataService.getReminder(reminderId);
      if (reminder) {
        setExistingReminder(reminder);
      } else {
        Alert.alert(
          I18n.t("common.error"),
          I18n.t("reminders.errors.failedToLoad")
        );
        navigateBack();
      }
    } catch (error) {
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("reminders.errors.failedToLoad")
      );
      navigateBack();
    } finally {
      setLoading(false);
    }
  };

  // Note: We rely on Firestore real-time listeners for automatic updates
  // No manual refresh needed as the dataService has real-time listeners set up

  const [selectedPetIds, setSelectedPetIds] = useState<string[]>(
    route.params?.petId ? [route.params.petId] : selectedPet?.id ? [selectedPet.id] : pets[0]?.id ? [pets[0].id] : []
  );
  const [selectedType, setSelectedType] =
    useState<Reminder["type"]>("vet_appointment");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  });
  const [dueTime, setDueTime] = useState(() => {
    const defaultTime = new Date();
    defaultTime.setHours(9, 0, 0, 0);
    return defaultTime;
  });
  const [recurringOption, setRecurringOption] = useState<
    "none" | Reminder["recurringInterval"]
  >("none");
  const [customDays, setCustomDays] = useState("");
  const [reminderTimeOption, setReminderTimeOption] = useState("none");

  useEffect(() => {
    if (existingReminder) {
      setSelectedPetIds(existingReminder.petIds || [existingReminder.petId]);
      setSelectedType(existingReminder.type);
      setTitle(existingReminder.title);
      setDescription(existingReminder.description || "");
      setDueDate(new Date(existingReminder.dueDate));
      setDueTime(new Date(existingReminder.dueDate));
      setRecurringOption(
        existingReminder.isRecurring
          ? existingReminder.recurringInterval || "daily"
          : "none"
      );
      setCustomDays(existingReminder.customIntervalDays?.toString() || "");

      if (existingReminder.reminderTime) {
        const diffMs =
          existingReminder.dueDate.getTime() -
          existingReminder.reminderTime.getTime();
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        const option = REMINDER_TIME_OPTIONS.find(
          (opt) => opt.value === diffMinutes
        );
        setReminderTimeOption(option?.id || "custom");
      }
    }
  }, [existingReminder, REMINDER_TIME_OPTIONS]);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [limitInfo, setLimitInfo] = useState<{ current: number; max: number } | null>(null);

  const handleSave = async () => {
    if (loading) {
      return;
    }

    if (selectedPetIds.length === 0) {
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("reminders.errors.pleaseSelectPet")
      );
      return;
    }

    if (!title.trim()) {
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("reminders.errors.pleaseEnterTitle")
      );
      return;
    }

    const finalDateTime = new Date(
      dueDate.getFullYear(),
      dueDate.getMonth(),
      dueDate.getDate(),
      dueTime.getHours(),
      dueTime.getMinutes(),
      0,
      0
    );

    if (!isEditing || (isEditing && !existingReminder?.isCompleted)) {
      const now = new Date();
      if (finalDateTime <= now) {
        Alert.alert(
          I18n.t("common.error"),
          I18n.t("reminders.errors.selectFutureDateTime")
        );
        return;
      }
    }

    if (
      recurringOption === "custom" &&
      (!customDays || isNaN(parseInt(customDays)) || parseInt(customDays) < 1)
    ) {
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("reminders.errors.validCustomInterval")
      );
      return;
    }

    setLoading(true);

    try {
      let reminderTime: Date | undefined;
      const now = new Date();

      if (selectedType === "medication" || selectedType === "flea_tick") {
        reminderTime = finalDateTime;
      } else {
        const selectedReminderOption = REMINDER_TIME_OPTIONS.find(
          (opt) => opt.id === reminderTimeOption
        );
        if (selectedReminderOption?.value) {
          const calculatedReminderTime = new Date(
            finalDateTime.getTime() - selectedReminderOption.value * 60 * 1000
          );
          reminderTime =
            calculatedReminderTime > now
              ? calculatedReminderTime
              : finalDateTime;
        } else {
          reminderTime = finalDateTime;
        }
      }

      if (isEditing) {
        const updates: Partial<Reminder> = {
          petId: selectedPetIds[0],
          petIds: selectedPetIds.length > 1 ? selectedPetIds : undefined,
          type: selectedType,
          title: title.trim(),
          description: description.trim() || undefined,
          dueDate: finalDateTime,
          reminderTime,
          isRecurring: recurringOption !== "none",
          recurringInterval:
            recurringOption === "none" ? undefined : recurringOption,
          customIntervalDays:
            recurringOption === "custom" ? parseInt(customDays) : undefined,
        };

        await reminderService.updateReminder(existingReminder!.id, updates);
        
        // Force reload of the reminder data to ensure UI reflects changes
        setTimeout(() => {
          if (reminderId) {
            loadReminder();
          }
        }, 100);
      } else {
        if (!user?.id) {
          Alert.alert(I18n.t("common.error"), "User not authenticated");
          return;
        }

        const limitCheck = await userLimitsService.checkReminderLimit(user.id);
        if (!limitCheck.allowed) {
          setLoading(false);
          setLimitInfo({
            current: limitCheck.currentCount || 0,
            max: limitCheck.maxCount || 200
          });
          setShowPaywall(true);
          return;
        }

        const reminderData: Omit<Reminder, "id" | "createdAt" | "updatedAt"> = {
          petId: selectedPetIds[0] || "",
          petIds: selectedPetIds.length > 1 ? selectedPetIds : undefined,
          type: selectedType,
          title: title.trim(),
          description: description.trim() || undefined,
          dueDate: finalDateTime,
          reminderTime,
          isCompleted: false,
          isRecurring: recurringOption !== "none",
          recurringInterval:
            recurringOption === "none" ? undefined : recurringOption,
          customIntervalDays:
            recurringOption === "custom" ? parseInt(customDays) : undefined,
        };

        await reminderService.createReminder(reminderData);

        if (previousRoute?.name === "AddEditPet") {
          const newPet = pets.find((p) => p.id === selectedPetIds[0]);
          if (newPet) {
            setSelectedPet(newPet);
          }
        }
      }

      navigateBack();
    } catch (error) {
      Alert.alert(
        I18n.t("common.error"),
        isEditing
          ? I18n.t("reminders.errors.failedToUpdate")
          : I18n.t("reminders.errors.failedToCreate")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    if (!isEditing) return;

    Alert.alert(
      I18n.t("reminders.deleteReminder"),
      I18n.t("reminders.deleteConfirmation", {
        title: existingReminder?.title,
      }),
      [
        { text: I18n.t("common.cancel"), style: "cancel" },
        {
          text: I18n.t("common.delete"),
          style: "destructive",
          onPress: async () => {
            try {
              await reminderService.deleteReminder(existingReminder!.id);

              navigation.reset({
                index: 0,
                routes: [{ name: "RemindersList" }],
              });
            } catch (error) {
              Alert.alert(
                I18n.t("common.error"),
                I18n.t("reminders.errors.failedToDelete")
              );
            }
          },
        },
      ]
    );
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View
            style={[
              styles.container,
              { justifyContent: "center", alignItems: "center" },
            ]}
          >
            <PawLoadingIndicator size="large" />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              navigateBack();
            }}
            style={{ padding: 8 }}
          >
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isEditing
              ? I18n.t("reminders.editReminder")
              : I18n.t("reminders.newReminder")}
          </Text>
          {isEditing ? (
            <TouchableOpacity onPress={handleDelete}>
              <Ionicons
                name="trash-outline"
                size={24}
                color={colors.statusOverdue}
              />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 24 }} />
          )}
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Pet Selection */}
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
                    onPress={() => navigation.navigate("AddEditPet")}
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

            {/* Reminder Type */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {I18n.t("reminders.type")}
              </Text>
              <View style={styles.typeGrid}>
                {REMINDER_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type.id}
                    style={[
                      styles.typeOption,
                      {
                        width: responsiveGrid.width as any,
                        aspectRatio: responsiveGrid.aspectRatio,
                        padding: responsiveGrid.padding,
                      },
                      selectedType === type.id && styles.typeOptionSelected,
                    ]}
                    onPress={() => setSelectedType(type.id as Reminder["type"])}
                  >
                    <View style={styles.typeOptionContent}>
                      <Ionicons
                        name={type.icon as any}
                        size={responsiveGrid.iconSize}
                        color={
                          selectedType === type.id
                            ? colors.white
                            : colors.secondary
                        }
                      />
                      <Text
                        style={[
                          styles.typeOptionText,
                          { marginTop: responsiveGrid.marginTop },
                          selectedType === type.id &&
                            styles.typeOptionTextSelected,
                        ]}
                      >
                        {type.label}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Title & Description */}
            <View style={styles.section}>
              <Input
                label={I18n.t("reminders.titleRequired")}
                placeholder={I18n.t("reminders.titlePlaceholder")}
                value={title}
                onChangeText={setTitle}
              />

              <Input
                label={
                  isEditing
                    ? I18n.t("reminders.descriptionOptional")
                    : I18n.t("reminders.description")
                }
                placeholder={I18n.t("reminders.descriptionPlaceholder")}
                value={description}
                onChangeText={setDescription}
                multiline={isEditing}
                numberOfLines={isEditing ? 3 : undefined}
              />
            </View>

            {/* Date & Time */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {I18n.t("reminders.when")}
              </Text>

              <View style={styles.dateTimeRow}>
                <TouchableOpacity
                  style={[styles.dateTimeButton, styles.dateButton]}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={20}
                    color={colors.secondary}
                  />
                  <Text style={styles.dateTimeButtonText}>
                    {formatDate(dueDate)}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.dateTimeButton, styles.timeButton]}
                  onPress={() => setShowTimePicker(true)}
                >
                  <Ionicons
                    name="time-outline"
                    size={20}
                    color={colors.secondary}
                  />
                  <Text style={styles.dateTimeButtonText}>
                    {formatTime(dueTime)}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Recurring Options */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {I18n.t("reminders.repeat")}
              </Text>
              {RECURRING_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.recurringOption,
                    recurringOption === option.id &&
                      styles.recurringOptionSelected,
                  ]}
                  onPress={() => setRecurringOption(option.id as any)}
                >
                  <View
                    style={[
                      styles.radioButton,
                      recurringOption === option.id &&
                        styles.radioButtonSelected,
                    ]}
                  />
                  <Text style={styles.recurringOptionText}>{option.label}</Text>
                </TouchableOpacity>
              ))}

              {recurringOption === "custom" && (
                <Input
                  label={I18n.t("reminders.customDaysLabel")}
                  placeholder={I18n.t("reminders.customDaysPlaceholder")}
                  value={customDays}
                  onChangeText={setCustomDays}
                  keyboardType="numeric"
                  containerStyle={styles.customIntervalInput}
                />
              )}
            </View>

            {selectedType !== "medication" && selectedType !== "flea_tick" && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {I18n.t("reminders.remindMe")}
                </Text>
                <Text style={styles.sectionSubtitle}>
                  {I18n.t("reminders.remindMeDescription")}
                </Text>
                {REMINDER_TIME_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.reminderTimeOption,
                      reminderTimeOption === option.id &&
                        styles.reminderTimeOptionSelected,
                    ]}
                    onPress={() => setReminderTimeOption(option.id)}
                  >
                    <View
                      style={[
                        styles.radioButton,
                        reminderTimeOption === option.id &&
                          styles.radioButtonSelected,
                      ]}
                    />
                    <Text style={styles.reminderTimeOptionText}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Button
              title={
                isEditing
                  ? I18n.t("reminders.saveChanges")
                  : I18n.t("reminders.createReminder")
              }
              onPress={handleSave}
              loading={loading}
              style={styles.saveButton}
            />
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Date Picker */}
        <NativeDatePicker
          visible={showDatePicker}
          value={dueDate}
          mode="date"
          title={I18n.t("reminders.selectDate")}
          minimumDate={isEditing ? undefined : new Date()}
          onConfirm={(date) => {
            setDueDate(date);
            setShowDatePicker(false);
          }}
          onCancel={() => setShowDatePicker(false)}
        />

        {/* Time Picker */}
        <NativeDatePicker
          visible={showTimePicker}
          value={dueTime}
          mode="time"
          title={I18n.t("reminders.selectTime")}
          onConfirm={(time) => {
            const newTime = new Date(dueTime);
            newTime.setHours(time.getHours());
            newTime.setMinutes(time.getMinutes());
            newTime.setSeconds(0);
            newTime.setMilliseconds(0);
            setDueTime(newTime);
            setShowTimePicker(false);
          }}
          onCancel={() => setShowTimePicker(false)}
        />
        
        <PaywallModal
          visible={showPaywall}
          onClose={() => setShowPaywall(false)}
          onUpgradeSuccess={() => {
            setShowPaywall(false);
          }}
          limitType="reminders"
          suggestedTier="unlimited"
          currentUsage={limitInfo?.current?.toString()}
          maxLimit={limitInfo?.max?.toString()}
        />
      </SafeAreaView>
    </View>
  );
}
