import { Button } from "@/src/components/Button";
import { Input } from "@/src/components/Input";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import I18n from "@/src/i18n/i18n";
import { FontAwesome } from "@expo/vector-icons";
import auth, {
  getAuth,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
} from "@react-native-firebase/auth";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import * as AppleAuthentication from "expo-apple-authentication";
import { FirebaseError } from "firebase/app";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface LoginScreenProps {
  navigation: any;
}

export function LoginScreen({ navigation }: LoginScreenProps) {
  const { colors } = useSafeTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const auth = getAuth();
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
    } catch (error: any) {
      const err = error as FirebaseError;
      let errorMessage = I18n.t("auth.signInFailed");

      switch (err.code) {
        case "auth/wrong-password":
        case "auth/invalid-credential":
          errorMessage = I18n.t("auth.wrongPassword");
          break;
        case "auth/user-not-found":
          errorMessage = I18n.t("auth.userNotFound");
          break;
        case "auth/invalid-email":
          errorMessage = I18n.t("auth.invalidEmail");
          break;
        case "auth/user-disabled":
          errorMessage = I18n.t("auth.accountDisabled");
          break;
        case "auth/too-many-requests":
          errorMessage = I18n.t("auth.tooManyAttempts");
          break;
        case "auth/network-request-failed":
          errorMessage = I18n.t("errors.networkError");
          break;
        default:
          errorMessage = I18n.t("auth.signInFailed");
          break;
      }

      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });
      const signInResult = await GoogleSignin.signIn();

      const idToken = signInResult.data?.idToken;
      if (!idToken) {
        throw new Error("No ID token found");
      }

      const googleCredential = GoogleAuthProvider.credential(idToken);
      const auth = getAuth();
      await signInWithCredential(auth, googleCredential);
    } catch (error: any) {
      if (error.code !== "SIGN_IN_CANCELLED") {
        alert(
          I18n.t("auth.signInWithGoogle") +
            " " +
            I18n.t("errors.networkError") +
            ": " +
            (error.message || I18n.t("errors.unknownError"))
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAppleLogin = async () => {
    setLoading(true);
    try {
      const isAvailable = await AppleAuthentication.isAvailableAsync();
      if (!isAvailable) {
        alert(I18n.t("auth.appleSignInNotAvailable"));
        return;
      }

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      if (!credential.identityToken) {
        throw new Error("No identity token received from Apple");
      }

      // Create an Apple credential with the token
      const appleCredential = auth.AppleAuthProvider.credential(
        credential.identityToken
      );

      const firebaseAuth = getAuth();
      await signInWithCredential(
        firebaseAuth,
        appleCredential
      );
    } catch (error: any) {

      if (
        error.code === "ERR_CANCELED" ||
        error.code === "ERR_REQUEST_CANCELED"
      ) {
        return;
      }

      let errorMessage = I18n.t("auth.appleSignInFailed");
      if (error.code === "ERR_REQUEST_FAILED") {
        errorMessage = I18n.t("auth.appleSignInNotConfigured");
      } else if (error.message) {
        errorMessage += ": " + error.message;
      }

      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <Text style={styles.title}>{I18n.t("auth.welcome")}</Text>
              <Text style={styles.subtitle}>
                {I18n.t("auth.signInMessage")}
              </Text>
            </View>

            <View style={styles.form}>
              <Input
                label={I18n.t("auth.email")}
                placeholder={I18n.t("auth.email")}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Input
                label={I18n.t("auth.password")}
                placeholder={I18n.t("auth.password")}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />

              <TouchableOpacity
                onPress={() => navigation.navigate("ForgotPassword")}
                style={styles.forgotPassword}
              >
                <Text style={styles.forgotPasswordText}>
                  {I18n.t("auth.forgotPassword")}
                </Text>
              </TouchableOpacity>

              <Button
                title={I18n.t("auth.signIn")}
                onPress={handleLogin}
                loading={loading}
                style={styles.loginButton}
              />

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>
                  {I18n.t("auth.orContinueWith")}
                </Text>
                <View style={styles.dividerLine} />
              </View>

              <Button
                title={I18n.t("auth.signInWithGoogle")}
                onPress={handleGoogleLogin}
                variant="outline"
                disabled={loading}
                style={styles.socialButton}
                icon={
                  <FontAwesome name="google" size={20} color={colors.primary} />
                }
              />

              {Platform.OS === "ios" && (
                <Button
                  title={I18n.t("auth.signInWithApple")}
                  onPress={handleAppleLogin}
                  variant="outline"
                  disabled={loading}
                  style={StyleSheet.flatten([
                    styles.socialButton,
                    styles.appleButton,
                  ])}
                  icon={
                    <FontAwesome name="apple" size={20} color={colors.white} />
                  }
                  textStyle={styles.appleButtonText}
                />
              )}

              <View style={styles.footer}>
                <Text style={styles.footerText}>
                  {I18n.t("auth.dontHaveAccount")}{" "}
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
                  <Text style={styles.link}>{I18n.t("auth.signUp")}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
    keyboardView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 24,
      paddingVertical: 32,
    },
    header: {
      marginBottom: 32,
    },
    title: {
      ...typography.styles.h1,
      color: colors.text,
      marginBottom: 8,
    },
    subtitle: {
      ...typography.styles.body,
      color: colors.textSecondary,
    },
    form: {
      flex: 1,
    },
    forgotPassword: {
      alignSelf: "flex-end",
      marginBottom: 24,
    },
    forgotPasswordText: {
      ...typography.styles.bodySmall,
      color: colors.primary,
    },
    loginButton: {
      marginBottom: 24,
    },
    divider: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 24,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: colors.border,
    },
    dividerText: {
      marginHorizontal: 16,
      ...typography.styles.bodySmall,
      color: colors.secondary,
    },
    socialButton: {
      marginBottom: 12,
    },
    appleButton: {
      backgroundColor: colors.black,
      borderColor: colors.black,
    },
    appleButtonText: {
      color: colors.white,
    },
    footer: {
      flexDirection: "row",
      justifyContent: "center",
      marginTop: 32,
    },
    footerText: {
      ...typography.styles.bodySmall,
      color: colors.textSecondary,
    },
    link: {
      fontFamily: typography.body.semiBold,
      fontSize: 14,
      color: colors.accent,
    },
  });
