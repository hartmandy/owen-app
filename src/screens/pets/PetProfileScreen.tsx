import {
  PetDetailsAccordion,
  PetInsuranceAccordion,
  PetProfileHeader,
  PetRecordsAccordion,
  PetRemindersAccordion,
  VeterinarianAccordion,
} from "@/src/components/pet-profile";
import { PawLoadingIndicator } from "@/src/components/PawLoadingIndicator";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n, { languageChangeEmitter } from "@/src/i18n/i18n";
import { dataService } from "@/src/services/dataService";
import { emailService } from "@/src/services/emailService";
import { useUserStore } from "@/src/store/useUserStore";
import { Pet, Reminder, VetRecord } from "@/src/types";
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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface PetProfileScreenProps {
  navigation?: any;
  route?: { params?: { petId: string } };
}

export function PetProfileScreen({ navigation, route }: PetProfileScreenProps) {
  const { colors } = useSafeTheme();
  const petId = route?.params?.petId;
  const user = useUserStore((state) => state.user);
  const [pet, setPet] = useState<Pet | null>(null);
  const [records, setRecords] = useState<VetRecord[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [, forceUpdate] = useState({});

  const loadPetDetails = useCallback(async () => {
    if (!petId || !user?.id) return;
    try {
      const [loadedPet, petRecords, allReminders] = await Promise.all([
        dataService.getPet(petId),
        dataService.getVetRecordsByPetId(petId),
        dataService.getRemindersByUserId(user.id),
      ]);

      const petReminders = allReminders.filter(
        (reminder) => reminder.petId === petId || (reminder.petIds && reminder.petIds.includes(petId))
      );

      if (loadedPet) {
        setPet(loadedPet);
      }
      setRecords(petRecords);
      setReminders(petReminders);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  }, [petId, user?.id]);

  useEffect(() => {
    loadPetDetails();
  }, [loadPetDetails]);

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPetDetails();
    }, [loadPetDetails])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPetDetails();
    setRefreshing(false);
  };

  const handleEdit = () => {
    if (pet) {
      navigation?.navigate("AddEditPet", { petId: pet.id });
    }
  };

  const handleSendRecords = async () => {
    if (!pet) return;
    await emailService.exportPetRecords(pet, records);
  };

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
      borderBottomColor: colors.borderLight,
    },
    headerTitle: {
      ...typography.styles.h4,
      fontFamily: typography.body.semiBold,
      color: colors.text,
    },
    headerActions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
    },
    headerButton: {
      padding: 4,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 100,
    },
  });

  if (loading || !pet) {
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
          <TouchableOpacity onPress={() => navigation?.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{pet.name}</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={handleSendRecords}
              style={styles.headerButton}
            >
              <Ionicons name="share-outline" size={24} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleEdit} style={styles.headerButton}>
              <Ionicons
                name="create-outline"
                size={24}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          <PetProfileHeader pet={pet} />
          <PetDetailsAccordion pet={pet} />
          <VeterinarianAccordion pet={pet} />
          <PetInsuranceAccordion pet={pet} />
          <PetRecordsAccordion
            pet={pet}
            records={records}
            navigation={navigation}
          />
          <PetRemindersAccordion
            pet={pet}
            reminders={reminders}
            navigation={navigation}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
