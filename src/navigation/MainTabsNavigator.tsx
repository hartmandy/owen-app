import { useReminderBadge } from "@/src/hooks/useReminderBadge";
import { ProfileNavigator } from "./ProfileNavigator";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import React, { useEffect, useState } from "react";
import { Platform, TouchableOpacity } from "react-native";
import I18n, { languageChangeEmitter } from "@/src/i18n/i18n";
import { PetsNavigator } from "./PetsNavigator";
import { RemindersNavigator } from "./RemindersNavigator";

const Tab = createBottomTabNavigator();

export function MainTabsNavigator() {
  const { colors } = useSafeTheme();
  const reminderBadgeCount = useReminderBadge();
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  return (
    <Tab.Navigator
      initialRouteName="Pets"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "notifications";

          if (route.name === "Reminders") {
            iconName = focused ? "notifications" : "notifications-outline";
          } else if (route.name === "Pets") {
            iconName = focused ? "paw" : "paw-outline";
          } else if (route.name === "Profile") {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.secondary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.borderLight,
          height: Platform.OS === 'ios' ? 85 : 60,
          paddingBottom: Platform.OS === 'ios' ? 25 : 8,
          paddingTop: 8,
        },
        tabBarButton: (props) => (
          <TouchableOpacity
            {...(props as any)}
            activeOpacity={1}
            delayLongPress={props.delayLongPress || undefined}
            style={[props.style, { backgroundColor: 'transparent' }]}
            accessible={true}
            accessibilityRole="tab"
          />
        ),
      })}
    >
      <Tab.Screen
        name="Pets"
        component={PetsNavigator}
        options={{ 
          headerShown: false,
          tabBarLabel: I18n.t('navigation.pets'),
          tabBarAccessibilityLabel: I18n.t('navigation.pets'),
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            const state = navigation.getState();
            const currentRoute = state.routes[state.index];
            
            if (currentRoute.name === 'Pets') {
              // Check if we're already on the PetsList screen
              const petsState = currentRoute.state;
              const currentIndex = petsState?.index ?? 0;
              const isOnPetsList = petsState?.routes?.[currentIndex]?.name === 'PetsList';
              
              // Only reset if we're NOT already on the main pets list
              if (!isOnPetsList) {
                e.preventDefault();
                navigation.reset({
                  index: 0,
                  routes: [
                    {
                      name: 'Pets',
                      state: {
                        routes: [{ name: 'PetsList' }],
                        index: 0,
                      },
                    },
                  ],
                });
              }
            }
          },
        })}
      />
      <Tab.Screen
        name="Reminders"
        component={RemindersNavigator}
        options={{
          headerShown: false,
          tabBarBadge: reminderBadgeCount > 0 ? reminderBadgeCount : undefined,
          tabBarBadgeStyle: { backgroundColor: '#C5C2B9', color: '#000000' },
          tabBarLabel: I18n.t('navigation.reminders'),
          tabBarAccessibilityLabel: I18n.t('navigation.reminders') + (reminderBadgeCount > 0 ? ` with ${reminderBadgeCount} pending reminders` : ''),
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            const state = navigation.getState();
            const currentRoute = state.routes[state.index];

            // If we're already on the Reminders tab
            if (currentRoute.name === 'Reminders') {
              // Check if we're already on the RemindersList screen
              const remindersState = currentRoute.state;
              const currentIndex = remindersState?.index ?? 0;
              const isOnRemindersList = remindersState?.routes?.[currentIndex]?.name === 'RemindersList';

              // Only reset if we're NOT already on the main reminders list
              if (!isOnRemindersList) {
                e.preventDefault();
                navigation.reset({
                  index: 0,
                  routes: [
                    {
                      name: 'Reminders',
                      state: {
                        routes: [{ name: 'RemindersList' }],
                        index: 0,
                      },
                    },
                  ],
                });
              }
            } else {
              // Coming from a different tab - check if Reminders stack needs reset
              const remindersTabIndex = state.routes.findIndex(r => r.name === 'Reminders');
              if (remindersTabIndex !== -1) {
                const remindersRoute = state.routes[remindersTabIndex];
                const remindersState = remindersRoute.state;
                const currentIndex = remindersState?.index ?? 0;
                const currentScreen = remindersState?.routes?.[currentIndex]?.name;

                // If Reminders stack is not on RemindersList, reset it after navigation
                if (currentScreen && currentScreen !== 'RemindersList') {
                  // Let the default tab press happen first
                  setTimeout(() => {
                    const nav = navigation as any;
                    nav.navigate('Reminders', {
                      screen: 'RemindersList'
                    });
                  }, 50);
                }
              }
            }
          },
        })}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileNavigator}
        options={{ 
          headerShown: false,
          tabBarLabel: I18n.t('navigation.profile'),
          tabBarAccessibilityLabel: I18n.t('navigation.profile'),
        }}
      />
    </Tab.Navigator>
  );
}
