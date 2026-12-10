import { Button } from "@/src/components/Button";
import { CondolencesModal } from "@/src/components/CondolencesModal";
import { EnhancedDeletePetModal } from "@/src/components/EnhancedDeletePetModal";
import { PawLoadingIndicator } from "@/src/components/PawLoadingIndicator";
import { PaywallModal } from "@/src/components/PaywallModal";
import {
  BasicInformationStep,
  EmergencyContactStep,
  HealthInformationStep,
  PetInsuranceStep,
  PhysicalDetailsStep,
  VeterinarianStep,
} from "@/src/components/pet-form";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n, { languageChangeEmitter } from "@/src/i18n/i18n";
import { birthdayReminderService } from "@/src/services/birthdayReminderService";
import { dataService } from "@/src/services/dataService";
import { userLimitsService } from "@/src/services/userLimitsService";
import { subscriptionService } from "@/src/services/subscriptionService";
import { usePetStore } from "@/src/store/usePetStore";
import { useUserStore } from "@/src/store/useUserStore";
import { Pet } from "@/src/types";
import { formatPhoneNumber, validatePhoneNumber } from "@/src/utils/validation";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as MailComposer from "expo-mail-composer";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface AddEditPetScreenProps {
  navigation: any;
  route?: { params?: { pet?: Pet; petId?: string } };
}

export function AddEditPetScreen({ navigation, route }: AddEditPetScreenProps) {
  const { colors } = useSafeTheme();
  const petId = route?.params?.petId;
  const existingPetFromParams = route?.params?.pet;
  const isEditMode = !!(existingPetFromParams || petId);
  const [existingPet, setExistingPet] = useState<Pet | undefined>(
    existingPetFromParams
  );
  const [loading, setLoading] = useState(!!petId && !existingPetFromParams);
  const [, forceUpdate] = useState({});
  const user = useUserStore((state) => state.user);
  const loadPets = usePetStore((state) => state.loadPets);
  const setSelectedPet = usePetStore((state) => state.setSelectedPet);

  useEffect(() => {
    if (petId && !existingPetFromParams) {
      loadPetById();
    }
  }, [petId, existingPetFromParams]);

  useEffect(() => {
    if (existingPet?.id) {
      loadRecordsCount();
    }
  }, [existingPet?.id]);

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  const loadPetById = async () => {
    try {
      const pet = await dataService.getPet(petId!);
      if (pet) {
        setExistingPet(pet);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const loadRecordsCount = async () => {
    try {
      if (existingPet?.id) {
        const records = await dataService.getVetRecordsByPetId(existingPet.id);
        setPetRecordsCount(records.length);
      }
    } catch (error) {
    }
  };

  const [name, setName] = useState("");
  const [species, setSpecies] = useState<Pet["species"]>("dog");
  const [customSpecies, setCustomSpecies] = useState("");
  const [breed, setBreed] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState<Date | undefined>(undefined);
  const [ageInputMode, setAgeInputMode] = useState<"birthday" | "manual">(
    "birthday"
  );
  const [manualAgeYears, setManualAgeYears] = useState("");
  const [manualAgeMonths, setManualAgeMonths] = useState("");
  const handleAgeInputModeChange = (mode: "birthday" | "manual") => {
    setAgeInputMode(mode);

    if (mode === "birthday") {
      setManualAgeYears("");
      setManualAgeMonths("");
    } else {
      setDateOfBirth(undefined);
    }
  };
  const [gender, setGender] = useState<Pet["gender"]>("unknown");
  const [weight, setWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState<Pet["weightUnit"]>("lbs");
  const [color, setcolor] = useState("");
  const [markings, setMarkings] = useState("");
  const [microchipNumber, setMicrochipNumber] = useState("");
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);

  // Emergency Contact
  const [emergencyContactName, setEmergencyContactName] = useState("");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("");
  const [emergencyContactRelation, setEmergencyContactRelation] = useState("");

  // Veterinarian
  const [veterinarianName, setVeterinarianName] = useState("");
  const [veterinarianPhone, setVeterinarianPhone] = useState("");
  const [veterinarianAddress, setVeterinarianAddress] = useState("");

  // Pet Insurance
  const [insuranceName, setInsuranceName] = useState("");
  const [insuranceNumber, setInsuranceNumber] = useState("");
  const [insurancePolicyNumber, setInsurancePolicyNumber] = useState("");

  // Health Information
  const [allergies, setAllergies] = useState("");
  const [medications, setMedications] = useState("");
  const [specialNeeds, setSpecialNeeds] = useState("");
  const [notes, setNotes] = useState("");

  // Update form when pet data loads or existingPetFromParams changes
  useEffect(() => {
    const petToUse = existingPet || existingPetFromParams;
    if (petToUse) {
      setName(petToUse.name || "");
      setSpecies(petToUse.species || "dog");
      setCustomSpecies(petToUse.customSpecies || "");
      setBreed(petToUse.breed || "");
      setDateOfBirth(petToUse.dateOfBirth);
      setGender(petToUse.gender || "unknown");
      setWeight(petToUse.weight?.toString() || "");
      setWeightUnit(petToUse.weightUnit || "lbs");
      setcolor(petToUse.color || "");
      setMarkings(petToUse.markings || "");
      setMicrochipNumber(petToUse.microchipNumber || "");
      setPhotoUri(petToUse.photoUri);
      setEmergencyContactName(petToUse.emergencyContactName || "");
      setEmergencyContactPhone(petToUse.emergencyContactPhone || "");
      setEmergencyContactRelation(petToUse.emergencyContactRelation || "");
      setVeterinarianName(petToUse.veterinarianName || "");
      setVeterinarianPhone(petToUse.veterinarianPhone || "");
      setVeterinarianAddress(petToUse.veterinarianAddress || "");
      setInsuranceName(petToUse.insuranceName || "");
      setInsuranceNumber(petToUse.insuranceNumber || "");
      setInsurancePolicyNumber(petToUse.insurancePolicyNumber || "");
      setAllergies(petToUse.allergies || "");
      setMedications(petToUse.medications || "");
      setSpecialNeeds(petToUse.specialNeeds || "");
      setNotes(petToUse.notes || "");
    }
  }, [existingPet, existingPetFromParams]);

  // UI State
  const [currentSection, setCurrentSection] = useState(0);
  const [showSpeciesModal, setShowSpeciesModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCondolencesModal, setShowCondolencesModal] = useState(false);
  const [petRecordsCount, setPetRecordsCount] = useState(0);
  const [showPaywall, setShowPaywall] = useState(false);
  const [storageInfo, setStorageInfo] = useState<{ current: number; max: number } | null>(null);
  const [paywallLimitType, setPaywallLimitType] = useState<'storage' | 'pets'>('storage');

  // Phone validation states
  const [emergencyPhoneError, setEmergencyPhoneError] = useState<
    string | undefined
  >(undefined);
  const [vetPhoneError, setVetPhoneError] = useState<string | undefined>(
    undefined
  );
  const [insurancePhoneError, setInsurancePhoneError] = useState<
    string | undefined
  >(undefined);

  const sections = [
    I18n.t("pets.petDetails"),
    I18n.t("pets.addEditPet.physicalDetails"),
    I18n.t("pets.addEditPet.emergencyContact"),
    I18n.t("pets.vetDetails"),
    I18n.t("pets.addEditPet.petInsurance"),
    I18n.t("pets.addEditPet.healthInformation"),
  ];

  // Phone validation handlers
  const handleEmergencyPhoneChange = (text: string) => {
    setEmergencyContactPhone(text);
    if (text.trim() === "") {
      setEmergencyPhoneError(undefined);
    } else {
      const validation = validatePhoneNumber(text);
      setEmergencyPhoneError(validation.isValid ? undefined : validation.error);
    }
  };

  const handleVetPhoneChange = (text: string) => {
    setVeterinarianPhone(text);
    if (text.trim() === "") {
      setVetPhoneError(undefined);
    } else {
      const validation = validatePhoneNumber(text);
      setVetPhoneError(validation.isValid ? undefined : validation.error);
    }
  };

  const handleInsurancePhoneChange = (text: string) => {
    setInsuranceNumber(text);
    if (text.trim() === "") {
      setInsurancePhoneError(undefined);
    } else {
      const validation = validatePhoneNumber(text);
      setInsurancePhoneError(validation.isValid ? undefined : validation.error);
    }
  };

  const handlePhotoUpload = async () => {
    try {
      // Check storage limits before allowing photo upload
      if (user?.id) {
        const storageCheck = await userLimitsService.checkStorageLimit(user.id, 1); // Estimate 1MB for photo
        if (!storageCheck.allowed) {
          setStorageInfo({
            current: storageCheck.currentCount || 0,
            max: storageCheck.maxCount || 100
          });
          setPaywallLimitType('storage');
          setShowPaywall(true);
          return;
        }
      }

      Alert.alert(
        I18n.t("pets.addEditPet.addPhoto"),
        I18n.t("pets.addEditPet.chooseOption"),
        [
          {
            text: I18n.t("pets.addEditPet.takePhoto"),
            onPress: handleTakePhoto,
          },
          {
            text: I18n.t("pets.addEditPet.chooseFromLibrary"),
            onPress: handlePickImage,
          },
          { text: I18n.t("common.cancel"), style: "cancel" },
        ]
      );
    } catch (error) {
    }
  };

  const handleTakePhoto = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          I18n.t("pets.addEditPet.permissionDenied"),
          I18n.t("pets.addEditPet.cameraPermissionRequired")
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: "images",
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("pets.addEditPet.failedToTakePhoto")
      );
    }
  };

  const handlePickImage = async () => {
    try {
      // Use Android photo picker (no permissions required)
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        // Configure for Android photo picker compatibility
        selectionLimit: 1,
        orderedSelection: false,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("pets.addEditPet.failedToPickImage")
      );
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("pets.addEditPet.enterPetName")
      );
      return;
    }

    // Validate custom species if "other" is selected
    if (species === "other" && !customSpecies.trim()) {
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("pets.addEditPet.enterCustomSpecies")
      );
      return;
    }

    // Validate phone numbers if provided
    if (emergencyContactPhone.trim()) {
      const phoneValidation = validatePhoneNumber(emergencyContactPhone);
      if (!phoneValidation.isValid) {
        Alert.alert(
          I18n.t("common.error"),
          `${I18n.t("pets.addEditPet.emergencyPhoneError")}: ${
            phoneValidation.error
          }`
        );
        return;
      }
    }

    if (veterinarianPhone.trim()) {
      const phoneValidation = validatePhoneNumber(veterinarianPhone);
      if (!phoneValidation.isValid) {
        Alert.alert(
          I18n.t("common.error"),
          `${I18n.t("pets.addEditPet.veterinarianPhoneError")}: ${
            phoneValidation.error
          }`
        );
        return;
      }
    }

    if (insuranceNumber.trim()) {
      const phoneValidation = validatePhoneNumber(insuranceNumber);
      if (!phoneValidation.isValid) {
        Alert.alert(
          I18n.t("common.error"),
          `${I18n.t("pets.addEditPet.insurancePhoneError")}: ${
            phoneValidation.error
          }`
        );
        return;
      }
    }

    setLoading(true);

    try {
      let calculatedDateOfBirth = undefined;

      if (ageInputMode === "birthday") {
        calculatedDateOfBirth = dateOfBirth;
      } else if (ageInputMode === "manual") {
        if (manualAgeYears && manualAgeYears.trim()) {
          const now = new Date();
          const years = parseInt(manualAgeYears) || 0;
          const months = parseInt(manualAgeMonths) || 0;
          calculatedDateOfBirth = new Date(
            now.getFullYear() - years,
            now.getMonth() - months,
            now.getDate()
          );
        }
      }

      const petData = {
        name: name.trim(),
        species,
        customSpecies: species === "other" ? customSpecies.trim() : "",
        breed: breed.trim(),
        dateOfBirth: calculatedDateOfBirth,
        gender,
        weight: weight ? parseFloat(weight) : undefined,
        weightUnit,
        color: color.trim(),
        markings: markings.trim(),
        microchipNumber: microchipNumber.trim(),
        emergencyContactName: emergencyContactName.trim(),
        emergencyContactPhone: emergencyContactPhone.trim()
          ? formatPhoneNumber(emergencyContactPhone)
          : "",
        emergencyContactRelation: emergencyContactRelation.trim(),
        veterinarianName: veterinarianName.trim(),
        veterinarianPhone: veterinarianPhone.trim()
          ? formatPhoneNumber(veterinarianPhone)
          : "",
        veterinarianAddress: veterinarianAddress.trim(),
        insuranceName: insuranceName.trim(),
        insuranceNumber: insuranceNumber.trim()
          ? formatPhoneNumber(insuranceNumber)
          : "",
        insurancePolicyNumber: insurancePolicyNumber.trim(),
        allergies: allergies.trim(),
        medications: medications.trim(),
        specialNeeds: specialNeeds.trim(),
        notes: notes.trim(),
      };

      if (isEditMode && existingPet?.id) {
        let savedPhotoUri = existingPet.photoUri;
        if (photoUri && photoUri !== existingPet.photoUri) {
          try {
            const fileName = `pet_${existingPet.id}_${Date.now()}.jpg`;
            const uploadResult = await dataService.uploadFile(
              "pets",
              fileName,
              photoUri
            );
            savedPhotoUri = uploadResult.url;
            if (
              existingPet.photoUri &&
              existingPet.photoUri.startsWith("http")
            ) {
              try {
              } catch (error) {
              }
            }
          } catch (error) {
          }
        }

        const updatedPet = {
          ...existingPet,
          ...petData,
          photoUri: savedPhotoUri,
          updatedAt: new Date(),
        };

        await dataService.updatePet(existingPet.id, {
          ...petData,
          photoUri: savedPhotoUri,
        });

        if (loadPets && existingPet.userId) {
          await loadPets(existingPet.userId);
        }

        if (updatedPet.dateOfBirth) {
          await birthdayReminderService.updateBirthdayReminder(
            updatedPet,
            user?.id
          );
        }

        if (navigation.canGoBack()) {
          const state = navigation.getState();
          const previousRoute = state.routes[state.index - 1];

          if (previousRoute?.name === "CreateReminder") {
            setSelectedPet(updatedPet);
          }
        }

        navigation?.goBack();
      } else {
        if (!user?.id) {
          Alert.alert(
            I18n.t("common.error"),
            I18n.t("pets.addEditPet.userNotAuthenticated")
          );
          return;
        }

        const limitCheck = await userLimitsService.checkPetLimit(user.id);
        if (!limitCheck.allowed) {
          setStorageInfo({
            current: limitCheck.currentCount || 0,
            max: limitCheck.maxCount || 10
          });
          setPaywallLimitType('pets');
          setShowPaywall(true);
          return;
        }

        let savedPhotoUri = undefined;
        if (photoUri) {
          try {
            const fileName = `pet_${Date.now()}.jpg`;
            const uploadResult = await dataService.uploadFile(
              "pets",
              fileName,
              photoUri
            );
            savedPhotoUri = uploadResult.url;
          } catch (error) {
          }
        }

        const createdPet = await dataService.createPet({
          ...petData,
          userId: user.id,
          photoUri: savedPhotoUri,
        });

        // Note: Pet will be automatically added to store via Firestore listener
        // No need to manually call addPet() here

        if (loadPets) {
          await loadPets(user.id);
        }
        if (createdPet.dateOfBirth) {
          await birthdayReminderService.createBirthdayReminder(
            createdPet,
            user.id
          );
        }

        if (navigation.canGoBack()) {
          const state = navigation.getState();
          const previousRoute = state.routes[state.index - 1];

          if (previousRoute?.name === "CreateReminder") {
            setSelectedPet(createdPet);
            navigation.goBack();
          } else {
            navigation.replace("PetProfile", { petId: createdPet.id });
          }
        } else {
          navigation.replace("PetProfile", { petId: createdPet.id });
        }
      }
    } catch (error) {
      Alert.alert(
        I18n.t("common.error"),
        I18n.t("pets.addEditPet.failedToSavePet")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePet = async (
    reason: "mistake" | "passed",
    recordsOption: "email" | "delete"
  ) => {
    if (!existingPet?.id || !user?.id) return;

    try {
      if (petRecordsCount > 0 && recordsOption === "email") {
        const records = await dataService.getVetRecordsByPetId(existingPet.id);
        
        if (records.length > 0) {
          const isAvailable = await MailComposer.isAvailableAsync();
          
          if (isAvailable) {
            const recordsList = records.map((record, index) => 
              `${index + 1}. ${record.title} - ${new Date(record.recordDate).toLocaleDateString()}`
            ).join('\n');
            
            const emailOptions: MailComposer.MailComposerOptions = {
              recipients: [user.email || ""],
              subject: I18n.t("pets.deletePet.emailSubject", { petName: existingPet.name }),
              body: `${I18n.t("pets.deletePet.emailBodyGreeting", { userName: user.name || I18n.t("profile.unknown") })}\n\n${I18n.t("pets.deletePet.emailBodyIntro", { petName: existingPet.name })}\n\n${recordsList}\n\n${I18n.t("pets.deletePet.emailBodyWarning")}\n\n${I18n.t("pets.deletePet.emailBodyAdvice")}\n\n${I18n.t("pets.deletePet.emailBodySignature")}`,
            };
            
            try {
              const result = await MailComposer.composeAsync(emailOptions);
              
              if (result.status === MailComposer.MailComposerStatus.CANCELLED) {
                Alert.alert(
                  I18n.t("common.info"),
                  I18n.t("pets.deletePet.emailCancelled"),
                  [{ text: I18n.t("common.ok"), onPress: () => setShowDeleteModal(true) }]
                );
                return;
              }
            } catch (error) {
              Alert.alert(
                I18n.t("common.error"),
                I18n.t("pets.deletePet.emailError")
              );
            }
          } else {
            Alert.alert(
              I18n.t("common.error"),
              I18n.t("pets.deletePet.emailNotAvailable")
            );
          }
        }
      }

      const allReminders = await dataService.getRemindersByUserId(user.id);
      const petReminders = allReminders.filter(
        (reminder) => reminder.petId === existingPet.id
      );

      for (const reminder of petReminders) {
        if (!reminder.isCompleted) {
          await dataService.deleteReminder(reminder.id);
        }
      }

      const records = await dataService.getVetRecordsByPetId(existingPet.id);
      for (const record of records) {
        await dataService.deleteVetRecord(record.id);
      }

      await dataService.deletePet(existingPet.id);

      setShowDeleteModal(false);

      if (reason === "passed") {
        setShowCondolencesModal(true);
      } else {
        navigation?.reset({
          index: 0,
          routes: [{ name: "PetsList" }],
        });
      }
    } catch (error) {
      Alert.alert(I18n.t("common.error"), I18n.t("pets.deletePet.deleteError"));
    }
  };

  const handleCondolencesClose = () => {
    setShowCondolencesModal(false);
    navigation?.reset({
      index: 0,
      routes: [{ name: "PetsList" }],
    });
  };

  const renderCurrentSection = () => {
    switch (currentSection) {
      case 0:
        return (
          <BasicInformationStep
            name={name}
            setName={setName}
            species={species}
            setSpecies={setSpecies}
            customSpecies={customSpecies}
            setCustomSpecies={setCustomSpecies}
            breed={breed}
            setBreed={setBreed}
            dateOfBirth={dateOfBirth}
            setDateOfBirth={setDateOfBirth}
            ageInputMode={ageInputMode}
            setAgeInputMode={handleAgeInputModeChange}
            manualAgeYears={manualAgeYears}
            setManualAgeYears={setManualAgeYears}
            manualAgeMonths={manualAgeMonths}
            setManualAgeMonths={setManualAgeMonths}
            gender={gender}
            setGender={setGender}
            photoUri={photoUri}
            onPhotoUpload={handlePhotoUpload}
            showSpeciesModal={showSpeciesModal}
            setShowSpeciesModal={setShowSpeciesModal}
            showDatePicker={showDatePicker}
            setShowDatePicker={setShowDatePicker}
          />
        );
      case 1:
        return (
          <PhysicalDetailsStep
            weight={weight}
            setWeight={setWeight}
            weightUnit={weightUnit}
            setWeightUnit={setWeightUnit}
            color={color}
            setcolor={setcolor}
            markings={markings}
            setMarkings={setMarkings}
            microchipNumber={microchipNumber}
            setMicrochipNumber={setMicrochipNumber}
          />
        );
      case 2:
        return (
          <EmergencyContactStep
            emergencyContactName={emergencyContactName}
            setEmergencyContactName={setEmergencyContactName}
            emergencyContactPhone={emergencyContactPhone}
            emergencyPhoneError={emergencyPhoneError}
            handleEmergencyPhoneChange={handleEmergencyPhoneChange}
            emergencyContactRelation={emergencyContactRelation}
            setEmergencyContactRelation={setEmergencyContactRelation}
          />
        );
      case 3:
        return (
          <VeterinarianStep
            veterinarianName={veterinarianName}
            setVeterinarianName={setVeterinarianName}
            veterinarianPhone={veterinarianPhone}
            vetPhoneError={vetPhoneError}
            handleVetPhoneChange={handleVetPhoneChange}
            veterinarianAddress={veterinarianAddress}
            setVeterinarianAddress={setVeterinarianAddress}
          />
        );
      case 4:
        return (
          <PetInsuranceStep
            insuranceName={insuranceName}
            setInsuranceName={setInsuranceName}
            insuranceNumber={insuranceNumber}
            insurancePhoneError={insurancePhoneError}
            handleInsurancePhoneChange={handleInsurancePhoneChange}
            insurancePolicyNumber={insurancePolicyNumber}
            setInsurancePolicyNumber={setInsurancePolicyNumber}
          />
        );
      case 5:
        return (
          <HealthInformationStep
            allergies={allergies}
            setAllergies={setAllergies}
            medications={medications}
            setMedications={setMedications}
            specialNeeds={specialNeeds}
            setSpecialNeeds={setSpecialNeeds}
            notes={notes}
            setNotes={setNotes}
          />
        );
      default:
        return null;
    }
  };

  const canProceed = () => {
    if (currentSection === 0) {
      // Basic validation: name is required
      if (!name.trim()) {
        return false;
      }

      // Species is required (but not custom species validation here)
      if (!species) {
        return false;
      }

      // If "other" species is selected, custom species is required
      if (species === "other" && !customSpecies.trim()) {
        return false;
      }

      return true;
    }
    return true;
  };

  const handleNext = () => {
    if (currentSection < sections.length - 1) {
      setCurrentSection(currentSection + 1);
    }
  };

  const handlePrevious = () => {
    if (currentSection > 0) {
      setCurrentSection(currentSection - 1);
    }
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
      color: colors.text,
    },
    progressContainer: {
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
    progressBar: {
      height: 4,
      backgroundColor: colors.borderLight,
      borderRadius: 2,
      marginBottom: 8,
    },
    progressFill: {
      height: "100%",
      backgroundColor: colors.accent,
      borderRadius: 2,
    },
    progressText: {
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    keyboardView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: 16,
    },
    buttonContainer: {
      flexDirection: "row",
      paddingHorizontal: 24,
      paddingVertical: 16,
      gap: 12,
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
    },
    backButton: {
      flex: 1,
    },
    nextButton: {
      flex: 2,
    },
    nextButtonAdjusted: {
      flex: 1,
    },
    saveButton: {
      flex: 1,
    },
    deleteButton: {
      padding: 4,
    },
  });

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
          <TouchableOpacity onPress={() => navigation?.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isEditMode ? I18n.t("pets.editPet") : I18n.t("pets.addPet")}
          </Text>
          {isEditMode ? (
            <TouchableOpacity
              onPress={() => setShowDeleteModal(true)}
              style={styles.deleteButton}
            >
              <Ionicons name="trash-outline" size={24} color="#e74c3c" />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 24 }} />
          )}
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${((currentSection + 1) / sections.length) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {I18n.t("pets.addEditPet.stepOf", {
              current: currentSection + 1,
              total: sections.length,
              section: sections[currentSection],
            })}
          </Text>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
            {renderCurrentSection()}
          </ScrollView>

          <View style={styles.buttonContainer}>
            {currentSection > 0 && (
              <Button
                title={I18n.t("common.back")}
                onPress={handlePrevious}
                variant="secondary"
                style={styles.backButton}
              />
            )}

            {currentSection < sections.length - 1 ? (
              <>
                <Button
                  title={I18n.t("common.next")}
                  onPress={handleNext}
                  disabled={!canProceed()}
                  style={currentSection === 0 && isEditMode ? styles.nextButtonAdjusted : styles.nextButton}
                />
                {isEditMode && (
                  <Button
                    title={I18n.t("common.save")}
                    onPress={handleSave}
                    loading={loading}
                    variant="primary"
                    style={styles.saveButton}
                  />
                )}
              </>
            ) : (
              <Button
                title={
                  isEditMode ? I18n.t("common.save") : I18n.t("pets.addPet")
                }
                onPress={handleSave}
                loading={loading}
                disabled={!canProceed()}
                style={styles.nextButton}
              />
            )}
          </View>
        </KeyboardAvoidingView>

        <EnhancedDeletePetModal
          visible={showDeleteModal}
          petName={name || "this pet"}
          hasRecords={petRecordsCount > 0}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDeletePet}
        />

        <CondolencesModal
          visible={showCondolencesModal}
          petName={name || "your pet"}
          onClose={handleCondolencesClose}
        />

        <PaywallModal
          visible={showPaywall}
          onClose={() => setShowPaywall(false)}
          onUpgradeSuccess={() => {
            // Reload user limits after successful upgrade
            setShowPaywall(false);
          }}
          limitType={paywallLimitType}
          suggestedTier="unlimited"
          currentUsage={storageInfo?.current?.toString()}
          maxLimit={storageInfo?.max?.toString()}
        />
      </SafeAreaView>
    </View>
  );
}
