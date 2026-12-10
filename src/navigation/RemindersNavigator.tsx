import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { RemindersScreen } from '@/src/screens/reminders/RemindersScreen';
import { AddEditReminderScreen } from '@/src/screens/reminders/AddEditReminderScreen';
import { ViewReminderScreen } from '@/src/screens/reminders/ViewReminderScreen';
import { AddEditPetScreen } from '@/src/screens/pets/AddEditPetScreen';

const RemindersStack = createStackNavigator();

export function RemindersNavigator() {
  
  return (
    <RemindersStack.Navigator
      screenOptions={{
        cardStyle: {
          backgroundColor: '#FFFFFF',
        },
      }}
    >
      <RemindersStack.Screen 
        name="RemindersList" 
        component={RemindersScreen} 
        options={{ headerShown: false }}
      />
      <RemindersStack.Screen 
        name="CreateReminder" 
        component={AddEditReminderScreen} 
        options={{ headerShown: false }}
      />
      <RemindersStack.Screen 
        name="EditReminder" 
        component={AddEditReminderScreen} 
        options={{ headerShown: false }}
      />
      <RemindersStack.Screen 
        name="ViewReminder" 
        component={ViewReminderScreen} 
        options={{ headerShown: false }}
      />
      <RemindersStack.Screen 
        name="AddEditPet" 
        component={AddEditPetScreen} 
        options={{ headerShown: false }}
      />
    </RemindersStack.Navigator>
  );
}