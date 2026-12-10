import { Button } from "@/src/components/Button";
import { Input } from "@/src/components/Input";
import { NativeDatePicker } from "@/src/components/NativeDatePicker";
import { PawLoadingIndicator } from "@/src/components/PawLoadingIndicator";
import { PaywallModal } from "@/src/components/PaywallModal";
import {
  ReminderDateTimeSection,
  ReminderFormHeader,
  ReminderPetSelector,
  ReminderRecurringSection,
  ReminderTimeSection,
  ReminderTypeSelector,
} from "@/src/components/reminder-form";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n from "@/src/i18n/i18n";
import { dataService } from "@/src/services/dataService";
import { reminderService } from "@/src/services/reminderService";
import { userLimitsService } from "@/src/services/userLimitsService";
import { usePetStore } from "@/src/store/usePetStore";
import { useUserStore } from "@/src/store/useUserStore";
import { Reminder } from "@/src/types";
import { getResponsiveButtonGrid } from "@/src/utils/responsive";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createAddEditReminderScreenStyles } from "./AddEditReminderScreen.styles";
import {
  getRecurringOptions,
  getReminderTimeOptions,
  getReminderTypes,
} from "./reminderFormOptions";

interface AddEditReminderScreenProps {
  navigation: any;
  route: any;
}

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

  const styles = createAddEditReminderScreenStyles(colors);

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
        <ReminderFormHeader
          styles={styles}
          colors={colors}
          isEditing={isEditing}
          onBack={navigateBack}
          onDelete={handleDelete}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Pet Selection */}
            <ReminderPetSelector
              styles={styles}
              colors={colors}
              pets={pets}
              selectedPetIds={selectedPetIds}
              setSelectedPetIds={setSelectedPetIds}
              onAddPet={() => navigation.navigate("AddEditPet")}
            />

            {/* Reminder Type */}
            <ReminderTypeSelector
              styles={styles}
              colors={colors}
              reminderTypes={REMINDER_TYPES}
              selectedType={selectedType}
              setSelectedType={setSelectedType}
              responsiveGrid={responsiveGrid}
            />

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
            <ReminderDateTimeSection
              styles={styles}
              colors={colors}
              dueDate={dueDate}
              dueTime={dueTime}
              onDatePress={() => setShowDatePicker(true)}
              onTimePress={() => setShowTimePicker(true)}
            />

            {/* Recurring Options */}
            <ReminderRecurringSection
              styles={styles}
              recurringOptions={RECURRING_OPTIONS}
              recurringOption={recurringOption}
              setRecurringOption={setRecurringOption}
              customDays={customDays}
              setCustomDays={setCustomDays}
            />

            {selectedType !== "medication" && selectedType !== "flea_tick" && (
              <ReminderTimeSection
                styles={styles}
                reminderTimeOptions={REMINDER_TIME_OPTIONS}
                reminderTimeOption={reminderTimeOption}
                setReminderTimeOption={setReminderTimeOption}
              />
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
