import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { PetsScreen } from '@/src/screens/pets/PetsScreen';
import { AddEditPetScreen } from '@/src/screens/pets/AddEditPetScreen';
import { PetProfileScreen } from '@/src/screens/pets/PetProfileScreen';
import { VeterinaryRecordsScreen } from '@/src/screens/pets/VeterinaryRecordsScreen';
import { CreateVetRecordScreen } from '@/src/screens/pets/CreateVetRecordScreen';
import { ViewRecordScreen } from '@/src/screens/pets/ViewRecordScreen';

const PetsStack = createStackNavigator();

export function PetsNavigator() {
  
  return (
    <PetsStack.Navigator
      screenOptions={{
        cardStyle: {
          backgroundColor: '#FFFFFF',
        },
      }}
    >
      <PetsStack.Screen 
        name="PetsList" 
        component={PetsScreen} 
        options={{ headerShown: false }}
      />
      <PetsStack.Screen 
        name="AddEditPet" 
        component={AddEditPetScreen} 
        options={{ headerShown: false }}
      />
      <PetsStack.Screen 
        name="PetProfile" 
        component={PetProfileScreen} 
        options={{ headerShown: false }}
      />
      <PetsStack.Screen 
        name="VeterinaryRecords" 
        component={VeterinaryRecordsScreen} 
        options={{ headerShown: false }}
      />
      <PetsStack.Screen 
        name="CreateVetRecord" 
        component={CreateVetRecordScreen} 
        options={{ headerShown: false }}
      />
      <PetsStack.Screen 
        name="ViewRecord" 
        component={ViewRecordScreen} 
        options={{ headerShown: false }}
      />
    </PetsStack.Navigator>
  );
}