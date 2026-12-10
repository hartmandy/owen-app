import { Button } from "@/src/components/Button";
import { Input } from "@/src/components/Input";
import { useSafeTheme } from '@/src/contexts/SafeThemeContext';
import { typography } from "@/src/constants/typography";
import { getAuth, sendPasswordResetEmail } from "@react-native-firebase/auth";
import React, { useState, useEffect } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

interface ForgotPasswordScreenProps {
  navigation: any;
}

export function ForgotPasswordScreen({
  navigation,
}: ForgotPasswordScreenProps) {
  const { colors } = useSafeTheme();
  const [email, setEmail] = useState("");
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  const handlePasswordReset = async () => {
    try {
      const auth = getAuth();
      await sendPasswordResetEmail(auth, email);
      Alert.alert(
        I18n.t("auth.resetEmailSent"),
        I18n.t("auth.resetEmailSentDescription")
      );
    } catch {
      Alert.alert(I18n.t("auth.resetEmailError"));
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
              <Text style={styles.title}>
                {I18n.t("auth.resetPassword")}
              </Text>
              <Text style={styles.subtitle}>
                {I18n.t("auth.resetPasswordDescription")}
              </Text>
            </View>

            <View style={styles.form}>
              <Input
                label={I18n.t("auth.email")}
                placeholder={I18n.t("auth.emailPlaceholder")}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Button
                title={I18n.t("auth.sendResetEmail")}
                onPress={handlePasswordReset}
                style={styles.button}
              />

              <Button
                title={I18n.t("auth.backToLogin")}
                onPress={() => navigation.goBack()}
                variant="outline"
              />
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
    marginBottom: 32,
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
  button: {
    marginBottom: 16,
  },
  successContainer: {
    flex: 1,
  },
  successText: {
    marginBottom: 32,
  },
});
