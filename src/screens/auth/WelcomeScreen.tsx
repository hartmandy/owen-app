import { Button } from "@/src/components/Button";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n from "@/src/i18n/i18n";
import React from "react";
import {
  Dimensions,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { height } = Dimensions.get("window");

interface WelcomeScreenProps {
  navigation: any;
}

export function WelcomeScreen({ navigation }: WelcomeScreenProps) {
  const { colors } = useSafeTheme();

  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          {/* Logo Section */}
          <View style={styles.logoSection}>
            <View style={styles.logoContainer}>
              <Image
                source={require("@/assets/images/logo.png")}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.owenText}>Owen</Text>

            <Text style={styles.tagline}>{I18n.t("auth.tagline")}</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionSection}>
            <Button
              title={I18n.t("auth.getStarted")}
              onPress={() => navigation.navigate("SignUp")}
              style={styles.signUpButton}
            />

            <Button
              title={I18n.t("auth.iHaveAccount")}
              onPress={() => navigation.navigate("Login")}
              variant="outline"
              style={styles.signInButton}
            />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    safeArea: {
      flex: 1,
    },
    content: {
      flex: 1,
      paddingHorizontal: 32,
      justifyContent: "space-between",
    },
    logoSection: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      marginTop: height * 0.1,
    },
    logoContainer: {
      width: 180,
      height: 180,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 32,
    },
    logo: {
      width: "100%",
      height: "100%",
      borderRadius: 20,
    },
    owenText: {
      fontSize: 48,
      fontFamily: "LibreBaskerville-Bold",
      color: colors.text,
      letterSpacing: 2,
      marginBottom: 12,
      textAlign: "center",
      width: "100%",
    },
    textLogo: {
      width: 200,
      height: 50,
      marginBottom: 12,
    },
    tagline: {
      ...typography.styles.bodyLarge,
      textAlign: "center",
      opacity: 0.7,
      color: colors.secondary,
    },
    actionSection: {
      paddingHorizontal: 24,
      paddingBottom: 48,
    },
    signUpButton: {
      marginBottom: 16,
    },
    signInButton: {
      marginBottom: 16,
    },
  });
