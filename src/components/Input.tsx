import { useSafeTheme } from "@/src/contexts/SafeThemeContext";
import { typography } from "@/src/constants/typography";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
  secureTextEntry?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function Input({
  label,
  error,
  containerStyle,
  secureTextEntry,
  accessibilityLabel,
  accessibilityHint,
  ...props
}: InputProps) {
  const { colors } = useSafeTheme();
  const [showPassword, setShowPassword] = useState(false);

  const styles = StyleSheet.create({
    container: {
      marginBottom: 16,
    },
    label: {
      ...typography.styles.label,
      marginBottom: 6,
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 12,
    },
    input: {
      flex: 1,
      height: 48,
      ...typography.styles.body,
      textAlignVertical: "center",
    },
    eyeIcon: {
      padding: 8,
    },
    error: {
      ...typography.styles.caption,
      color: colors.error,
      marginTop: 4,
    },
  });

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      )}
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: error ? colors.inputBorderError : colors.inputBorder,
            backgroundColor: colors.inputBackground,
          },
        ]}
      >
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholderTextColor={colors.textPlaceholder}
          secureTextEntry={secureTextEntry && !showPassword}
          accessible={true}
          accessibilityLabel={accessibilityLabel || label || props.placeholder}
          accessibilityHint={accessibilityHint || (error ? `Error: ${error}` : undefined)}
          {...props}
        />
        {secureTextEntry && (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? "Hide password" : "Show password"}
            accessibilityHint="Toggles password visibility"
          >
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={20}
              color={colors.secondary}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

