import { ProfileScreen } from "@/src/screens/ProfileScreen";
import { SubscriptionScreen } from "@/src/screens/subscription/SubscriptionScreen";
import { createStackNavigator } from "@react-navigation/stack";
import React from "react";

export type ProfileStackParamList = {
  ProfileMain: undefined;
  Subscription: undefined;
};

const Stack = createStackNavigator<ProfileStackParamList>();

export function ProfileNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="ProfileMain" component={ProfileScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
    </Stack.Navigator>
  );
}