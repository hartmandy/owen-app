import { PawLoadingIndicator } from "@/src/components/PawLoadingIndicator";
import { SafeThemeProvider } from "@/src/contexts/SafeThemeContext";
import { authService } from "@/src/services/authService";
import { database } from "@/src/services/database";
import { languagePreferenceService } from "@/src/services/languagePreferenceService";
import { notificationPreferencesService } from "@/src/services/notificationPreferences";
import { notificationService } from "@/src/services/notifications";
import { useUserStore } from "@/src/store/useUserStore";
import {
  FirebaseAuthTypes,
  getAuth,
  onAuthStateChanged,
} from "@react-native-firebase/auth";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import "react-native-reanimated";
import "./src/i18n/i18n";
import { AuthNavigator, AuthenticatedNavigator } from "./src/navigation";

SplashScreen.preventAutoHideAsync();
const Stack = createStackNavigator();

function AuthAwareNavigator({
  onInitializationComplete,
}: {
  onInitializationComplete: () => void;
}) {
  const [initializing, setInitializing] = useState(true);
  const [servicesInitialized, setServicesInitialized] = useState(false);
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);

  const setUserInStore = useUserStore((state) => state.setUser);

  // Add a safety timeout to prevent getting stuck on splash screen
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (initializing) {
        console.warn("Forcing initialization complete due to timeout");
        setInitializing(false);
        onInitializationComplete();
      }
    }, 2000); // 2 second timeout

    return () => clearTimeout(timeout);
  }, [initializing, onInitializationComplete]);

  // Initialize only once
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let mounted = true;

    const handleAuthStateChanged = async (
      user: FirebaseAuthTypes.User | null,
    ) => {
      if (!mounted) return;

      setUser(user);

      // Sync user when authenticated
      if (user) {
        try {
          await authService.syncUserWithDatabase(user);
        } catch (error) {
          console.error("Failed to sync user:", error);
        }
      } else {
        // Clear user from store when signed out
        setUserInStore(null);
      }

      if (initializing && mounted) {
        setInitializing(false);
        onInitializationComplete();
      }
    };

    // Initialize app services at startup
    const initializeApp = async () => {
      try {
        // Initialize language preference first (before any UI renders)
        await languagePreferenceService.initializeLanguagePreference();

        // Initialize database and services before authentication
        if (!servicesInitialized) {
          try {
            // Initialize database (SQLite) - only for fallback mode
            try {
              await database.init();
            } catch (error) {
              // SQLite initialization failed, continuing with cloud-only mode
            }

            // Initialize notification preferences
            await notificationPreferencesService.loadPreferences();

            // Initialize notifications
            await notificationService.init();

            setServicesInitialized(true);
          } catch (initError) {
            // Service initialization failed, continuing anyway
          }
        }

        // Configure Google Sign-In
        GoogleSignin.configure({
          webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || "",
        });

        // Set up auth listener
        const auth = getAuth();
        if (mounted) {
          unsubscribe = onAuthStateChanged(auth, handleAuthStateChanged);
        }
      } catch (error) {
        console.error("Failed to initialize app:", error);
        // Force initialization complete to prevent infinite splash screen
        if (mounted) {
          setInitializing(false);
          onInitializationComplete();
        }
      }
    };

    initializeApp();

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, []); // Empty dependency array - run only once

  // Show loading indicator while initializing to prevent flash of Welcome screen
  if (initializing) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#FFFFFF",
        }}
      >
        <View style={{ marginBottom: 100 }}>
          <PawLoadingIndicator size="large" />
        </View>
      </View>
    );
  }

  // Show authenticated or auth navigator based on user state
  return user ? (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: {
          backgroundColor: "transparent",
        },
      }}
    >
      <Stack.Screen name="Main" component={AuthenticatedNavigator} />
    </Stack.Navigator>
  ) : (
    <AuthNavigator />
  );
}

export default function App() {
  const [loaded] = useFonts({
    "LibreBaskerville-Regular": require("./assets/fonts/LibreBaskerville-Regular.ttf"),
    "LibreBaskerville-Bold": require("./assets/fonts/LibreBaskerville-Bold.ttf"),
    "SourceSans3-Regular": require("./assets/fonts/SourceSans3-Regular.ttf"),
    "SourceSans3-SemiBold": require("./assets/fonts/SourceSans3-SemiBold.ttf"),
    "SourceSans3-Bold": require("./assets/fonts/SourceSans3-Bold.ttf"),
  });

  const [appInitialized, setAppInitialized] = useState(false);

  const onInitializationComplete = useCallback(async () => {
    setAppInitialized(true);
    await SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    if (loaded && appInitialized) {
      SplashScreen.hideAsync();
    }
  }, [loaded, appInitialized]);

  return (
    <SafeThemeProvider>
      <View style={{ flex: 1 }}>
        <NavigationContainer>
          <AuthAwareNavigator
            onInitializationComplete={onInitializationComplete}
          />
        </NavigationContainer>
        <StatusBar style="auto" />
      </View>
    </SafeThemeProvider>
  );
}
