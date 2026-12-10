import { EmptyPetsState, PetCard, PetsHeader } from "@/src/components/pets";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { usePetStore } from "@/src/store/usePetStore";
import { Pet } from "@/src/types";
import React, { useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface PetsScreenProps {
  navigation: any;
}

export function PetsScreen({ navigation }: PetsScreenProps) {
  const { colors } = useSafeTheme();
  const [refreshing, setRefreshing] = useState(false);
  const pets = usePetStore((state) => state.pets);
  const setSelectedPet = usePetStore((state) => state.setSelectedPet);

  const handleRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handlePetPress = (pet: Pet) => {
    setSelectedPet(pet);
    navigation.navigate("PetProfile", { petId: pet.id });
  };

  const handleEditPet = (pet: Pet) => {
    navigation.navigate("AddEditPet", { petId: pet.id });
  };

  const handleAddPet = () => {
    navigation.navigate("AddEditPet");
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    safeArea: {
      flex: 1,
    },
    petsList: {
      flex: 1,
    },
    petsListContent: {
      paddingHorizontal: 24,
      paddingBottom: 100,
    },
  });

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <PetsHeader onAddPet={handleAddPet} />

        <ScrollView
          style={styles.petsList}
          contentContainerStyle={styles.petsListContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {pets.length === 0 ? (
            <EmptyPetsState onAddPet={handleAddPet} />
          ) : (
            pets.map((pet) => (
              <PetCard
                key={pet.id}
                pet={pet}
                onPress={() => handlePetPress(pet)}
                onEdit={() => handleEditPet(pet)}
              />
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
