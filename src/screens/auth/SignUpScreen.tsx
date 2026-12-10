import { Button } from "@/src/components/Button";
import { Input } from "@/src/components/Input";
import { LanguageSwitcher } from "@/src/components/LanguageSwitcher";
import { typography } from "@/src/constants/typography";
import { useSafeTheme } from '@/src/contexts/SafeThemeContext';
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';
import { legalLinksService } from "@/src/services/legalLinksService";
import { useUserStore } from "@/src/store/useUserStore";
import { validateEmail, validatePassword } from "@/src/utils/validation";
import { FontAwesome } from "@expo/vector-icons";
import auth, {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  signInWithCredential,
} from "@react-native-firebase/auth";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import * as AppleAuthentication from "expo-apple-authentication";
import * as WebBrowser from "expo-web-browser";
import { FirebaseError } from "firebase/app";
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

interface SignUpScreenProps {
  navigation: any;
}

const INVITE_CODE_PATTERN = /^PAWSHARE-[A-Z0-9]{6}$/;

export function SignUpScreen({ navigation }: SignUpScreenProps) {
  const { colors } = useSafeTheme();
  const setPendingInviteCode = useUserStore(
    (state) => state.setPendingInviteCode
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showInviteField, setShowInviteField] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [, forceUpdate] = useState({});
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    inviteCode?: string;
  }>({});

  // Validates the invite code field. Returns the normalized code if a valid
  // code was entered, null if the field was empty, or undefined if the code
  // was malformed (caller should treat as a validation failure).
  const validateInviteCode = (): string | null | undefined => {
    const trimmed = inviteCode.trim().toUpperCase();
    if (!trimmed) return null;
    if (!INVITE_CODE_PATTERN.test(trimmed)) return undefined;
    return trimmed;
  };

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      // Re-validate existing errors to update their language
      if (Object.keys(errors).length > 0) {
        const newErrors: typeof errors = {};

        if (errors.name) {
          if (!name.trim()) {
            newErrors.name = I18n.t("auth.nameRequired");
          }
        }

        if (errors.email) {
          if (!email) {
            newErrors.email = I18n.t("auth.emailRequired");
          } else if (!validateEmail(email)) {
            newErrors.email = I18n.t("auth.invalidEmail");
          }
        }

        if (errors.password) {
          const passwordValidation = validatePassword(password);
          if (!passwordValidation.isValid) {
            newErrors.password = passwordValidation.error;
          }
        }

        if (errors.confirmPassword && password !== confirmPassword) {
          newErrors.confirmPassword = I18n.t("auth.passwordsDoNotMatch");
        }

        setErrors(newErrors);
      }
      
      forceUpdate({});
    });

    return unsubscribe;
  }, [errors, name, email, password, confirmPassword]);

  const handleGoogleSignUp = async () => {
    const code = validateInviteCode();
    if (code === undefined) {
      setErrors({ inviteCode: I18n.t("auth.inviteCodeInvalid") });
      return;
    }
    if (code) setPendingInviteCode(code);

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
          I18n.t("auth.googleSignUpFailed") + ": " + (error.message || I18n.t("auth.pleaseTryAgain"))
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAppleSignUp = async () => {
    const code = validateInviteCode();
    if (code === undefined) {
      setErrors({ inviteCode: I18n.t("auth.inviteCodeInvalid") });
      return;
    }
    if (code) setPendingInviteCode(code);

    setLoading(true);
    try {
      // Check if Apple Sign-In is available
      const isAvailable = await AppleAuthentication.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert(I18n.t("common.error"), I18n.t("auth.appleSignInNotAvailable"));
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
      await signInWithCredential(firebaseAuth, appleCredential);
    } catch (error: any) {
      
      // Handle specific Apple Sign-In errors
      if (error.code === "ERR_CANCELED" || error.code === "ERR_REQUEST_CANCELED") {
        // User canceled, don't show an error
        return;
      }
      
      let errorMessage = I18n.t("auth.appleSignUpFailed");
      if (error.code === "ERR_REQUEST_FAILED") {
        errorMessage = I18n.t("auth.appleSignInNotConfigured");
      } else if (error.message) {
        errorMessage += ": " + error.message;
      }
      
      Alert.alert(I18n.t("auth.signUpError"), errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleTermsPress = async () => {
    await WebBrowser.openBrowserAsync(legalLinksService.getTermsOfUseUrl());
  };

  const handlePrivacyPress = async () => {
    await WebBrowser.openBrowserAsync(legalLinksService.getPrivacyPolicyUrl());
  };

  const handleSignUp = async () => {
    const newErrors: typeof errors = {};

    if (!name.trim()) {
      newErrors.name = I18n.t("auth.nameRequired");
    }

    if (!email) {
      newErrors.email = I18n.t("auth.emailRequired");
    } else if (!validateEmail(email)) {
      newErrors.email = I18n.t("auth.invalidEmail");
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      newErrors.password = passwordValidation.error;
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = I18n.t("auth.passwordsDoNotMatch");
    }

    const code = validateInviteCode();
    if (code === undefined) {
      newErrors.inviteCode = I18n.t("auth.inviteCodeInvalid");
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (code) setPendingInviteCode(code);

    setLoading(true);
    try {
      const auth = getAuth();
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Update the user's display name
      if (userCredential.user && name.trim()) {
        await userCredential.user.updateProfile({
          displayName: name.trim()
        });
      }
    } catch (error: any) {
      const err = error as FirebaseError;
      if (err.code === "auth/email-already-in-use") {
        Alert.alert(
          I18n.t("auth.accountExists"),
          I18n.t("auth.accountExistsMessage"),
          [
            {
              text: I18n.t("auth.goToSignIn"),
              onPress: () => navigation.navigate("Login"),
            },
          ]
        );
      } else {
        alert(I18n.t("auth.registrationFailed") + ": " + err.message);
      }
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
              <View style={styles.languageSwitcherContainer}>
                <LanguageSwitcher variant="inline" />
              </View>
              <Text style={styles.title}>{I18n.t("auth.signUp")}</Text>
              <Text style={styles.subtitle}>{I18n.t("auth.signUpMessage")}</Text>
            </View>

            <View style={styles.form}>
              <Input
                label={I18n.t("auth.name")}
                placeholder={I18n.t("auth.enterYourName")}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                error={errors.name}
              />

              <Input
                label={I18n.t("auth.email")}
                placeholder={I18n.t("auth.enterYourEmail")}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
              />

              <Input
                label={I18n.t("auth.password")}
                placeholder={I18n.t("auth.createPassword")}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                error={errors.password}
              />

              <Input
                label={I18n.t("auth.confirmPassword")}
                placeholder={I18n.t("auth.confirmYourPassword")}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                error={errors.confirmPassword}
              />

              {!showInviteField ? (
                <TouchableOpacity
                  onPress={() => setShowInviteField(true)}
                  style={styles.inviteToggle}
                  accessibilityRole="button"
                >
                  <Text style={styles.inviteToggleText}>
                    {I18n.t("auth.haveInviteCode")}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.inviteSection}>
                  <Input
                    label={I18n.t("auth.inviteCode")}
                    placeholder={I18n.t("auth.inviteCodePlaceholder")}
                    value={inviteCode}
                    onChangeText={(value) => {
                      setInviteCode(value);
                      if (errors.inviteCode) {
                        setErrors({ ...errors, inviteCode: undefined });
                      }
                    }}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    maxLength={15}
                    error={errors.inviteCode}
                  />
                  <Text style={styles.inviteHelpText}>
                    {I18n.t("auth.inviteCodeHelp")}
                  </Text>
                </View>
              )}

              <Button
                title={I18n.t("auth.signUp")}
                onPress={handleSignUp}
                loading={loading}
                style={styles.signUpButton}
              />

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>{I18n.t("auth.orContinueWith")}</Text>
                <View style={styles.dividerLine} />
              </View>

              <Button
                title={I18n.t("auth.signInWithGoogle")}
                onPress={handleGoogleSignUp}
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
                  onPress={handleAppleSignUp}
                  variant="outline"
                  disabled={loading}
                  style={StyleSheet.flatten([styles.socialButton, styles.appleButton])}
                  icon={
                    <FontAwesome name="apple" size={20} color={colors.white} />
                  }
                  textStyle={styles.appleButtonText}
                />
              )}

              <View style={styles.termsContainer}>
                <Text style={styles.termsText}>
                  {I18n.t("auth.bySigningUp")}{" "}
                </Text>
                <TouchableOpacity onPress={handleTermsPress}>
                  <Text style={styles.link}>{I18n.t("auth.termsOfService")}</Text>
                </TouchableOpacity>
                <Text style={styles.termsText}> {I18n.t("auth.and")} </Text>
                <TouchableOpacity onPress={handlePrivacyPress}>
                  <Text style={styles.link}>{I18n.t("auth.privacyPolicy")}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.footer}>
                <Text style={styles.footerText}>{I18n.t("auth.alreadyHaveAccount")} </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                  <Text style={styles.link}>{I18n.t("auth.signIn")}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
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
    marginBottom: 10,
  },
  languageSwitcherContainer: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    ...typography.styles.h1,
    marginBottom: 8,
    color: colors.text,
  },
  subtitle: {
    ...typography.styles.body,
    opacity: 0.7,
    color: colors.textSecondary,
  },
  form: {
    flex: 1,
  },
  signUpButton: {
    marginTop: 8,
    marginBottom: 18,
  },
  inviteToggle: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    marginBottom: 8,
  },
  inviteToggleText: {
    ...typography.styles.bodySmall,
    color: colors.accent,
    textDecorationLine: "underline",
  },
  inviteSection: {
    marginBottom: 4,
  },
  inviteHelpText: {
    ...typography.styles.bodySmall,
    color: colors.textSecondary,
    marginTop: -8,
    marginBottom: 12,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    marginHorizontal: 10,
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
  termsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginBottom: 18,
  },
  termsText: {
    ...typography.styles.bodySmall,
    color: colors.secondary,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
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
