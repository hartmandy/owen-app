import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { typography } from "../constants/typography";
import { useSafeTheme } from "../contexts/SafeThemeContext";
import I18n from "../i18n/i18n";
import { Button } from "./Button";

interface EnhancedDeletePetModalProps {
  visible: boolean;
  petName: string;
  hasRecords: boolean;
  onClose: () => void;
  onConfirm: (
    reason: "mistake" | "passed",
    recordsOption: "email" | "delete"
  ) => Promise<void>;
}

export function EnhancedDeletePetModal({
  visible,
  petName,
  hasRecords,
  onClose,
  onConfirm,
}: EnhancedDeletePetModalProps) {
  const { colors, isDark } = useSafeTheme();
  const styles = createStyles(colors, isDark);
  const [step, setStep] = useState<"reason" | "records">("reason");
  const [selectedReason, setSelectedReason] = useState<
    "mistake" | "passed" | null
  >(null);
  const [selectedRecordsOption, setSelectedRecordsOption] = useState<
    "email" | "delete" | null
  >(null);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!selectedReason || (hasRecords && !selectedRecordsOption)) return;

    setLoading(true);
    try {
      await onConfirm(selectedReason, selectedRecordsOption || "delete");
    } finally {
      setLoading(false);
      setSelectedReason(null);
      setSelectedRecordsOption(null);
      setStep("reason");
    }
  };

  const handleClose = () => {
    setSelectedReason(null);
    setSelectedRecordsOption(null);
    setStep("reason");
    onClose();
  };

  const handleNext = () => {
    if (selectedReason && hasRecords) {
      setStep("records");
    } else {
      // If no records, proceed directly to confirm
      setSelectedRecordsOption("delete");
      handleConfirm();
    }
  };

  const ReasonOption = ({
    reason,
    title,
    icon,
    iconColor,
  }: {
    reason: "mistake" | "passed";
    title: string;
    icon: string;
    iconColor: string;
  }) => (
    <TouchableOpacity
      style={[
        styles.reasonOption,
        selectedReason === reason && styles.selectedReasonOption,
      ]}
      onPress={() => setSelectedReason(reason)}
    >
      <View style={styles.reasonContent}>
        <Ionicons
          name={icon as any}
          size={24}
          color={iconColor}
        />
        <Text
          style={[
            styles.reasonText,
            selectedReason === reason && styles.selectedReasonText,
          ]}
        >
          {title}
        </Text>
      </View>
      <View
        style={[
          styles.radioButton,
          selectedReason === reason && styles.selectedRadioButton,
        ]}
      >
        {selectedReason === reason && <View style={styles.radioButtonInner} />}
      </View>
    </TouchableOpacity>
  );

  const RecordsOption = ({
    option,
    title,
    icon,
  }: {
    option: "email" | "delete";
    title: string;
    icon: string;
  }) => (
    <TouchableOpacity
      style={[
        styles.reasonOption,
        selectedRecordsOption === option && styles.selectedReasonOption,
      ]}
      onPress={() => setSelectedRecordsOption(option)}
    >
      <View style={styles.reasonContent}>
        <Ionicons
          name={icon as any}
          size={24}
          color={colors.primary}
        />
        <Text
          style={[
            styles.reasonText,
            selectedRecordsOption === option && styles.selectedReasonText,
          ]}
        >
          {title}
        </Text>
      </View>
      <View
        style={[
          styles.radioButton,
          selectedRecordsOption === option && styles.selectedRadioButton,
        ]}
      >
        {selectedRecordsOption === option && (
          <View style={styles.radioButtonInner} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {step === "reason"
                ? I18n.t("pets.deletePet.title", { petName })
                : I18n.t("pets.deletePet.recordsTitle", { petName })}
            </Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Ionicons
                name="close"
                size={24}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          {step === "reason" ? (
            <>
              <Text style={styles.subtitle}>
                {I18n.t("pets.deletePet.subtitle", { petName })}
              </Text>

              <Text style={styles.note}>{I18n.t("pets.deletePet.note")}</Text>

              <View style={styles.reasonsContainer}>
                <ReasonOption
                  reason="mistake"
                  title={I18n.t("pets.deletePet.reasonMistake")}
                  icon="refresh-outline"
                  iconColor={colors.primary}
                />

                <ReasonOption
                  reason="passed"
                  title={I18n.t("pets.deletePet.reasonPassed")}
                  icon="heart-outline"
                  iconColor={colors.error}
                />
              </View>

              <View style={styles.buttonContainer}>
                <Button
                  title={I18n.t("common.cancel")}
                  onPress={handleClose}
                  variant="secondary"
                  style={styles.cancelButton}
                />
                <Button
                  title={
                    hasRecords && selectedReason
                      ? I18n.t("common.next")
                      : I18n.t("pets.deletePet.confirm")
                  }
                  onPress={handleNext}
                  disabled={!selectedReason || loading}
                  loading={loading && !hasRecords}
                  style={{
                    ...styles.confirmButton,
                    backgroundColor: colors.error,
                  }}
                />
              </View>
            </>
          ) : (
            <>
              <View style={styles.reasonsContainer}>
                <RecordsOption
                  option="email"
                  title={I18n.t("pets.deletePet.recordsEmailMe")}
                  icon="mail-outline"
                />

                <RecordsOption
                  option="delete"
                  title={I18n.t("pets.deletePet.recordsJustDelete")}
                  icon="trash-outline"
                />
              </View>

              <View style={styles.buttonContainer}>
                <Button
                  title={I18n.t("common.back")}
                  onPress={() => setStep("reason")}
                  variant="secondary"
                  style={styles.cancelButton}
                />
                <Button
                  title={I18n.t("pets.deletePet.confirm")}
                  onPress={handleConfirm}
                  disabled={!selectedRecordsOption || loading}
                  loading={loading}
                  style={{
                    ...styles.confirmButton,
                    backgroundColor: colors.error,
                  }}
                />
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: any, isDark: boolean) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 24,
    },
    modalContainer: {
      backgroundColor: colors.background,
      borderRadius: 16,
      padding: 24,
      width: "100%",
      maxWidth: 400,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 16,
    },
    title: {
      ...typography.styles.h4,
      color: colors.text,
      flex: 1,
      marginRight: 16,
    },
    closeButton: {
      padding: 4,
    },
    subtitle: {
      ...typography.styles.body,
      color: colors.textSecondary,
      marginBottom: 16,
      lineHeight: 24,
    },
    note: {
      ...typography.styles.bodySmall,
      color: colors.textSecondary,
      marginBottom: 24,
      lineHeight: 20,
      fontStyle: "italic",
    },
    reasonsContainer: {
      marginBottom: 32,
      gap: 12,
    },
    reasonOption: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: 16,
      backgroundColor: colors.background,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: colors.border,
    },
    selectedReasonOption: {
      backgroundColor: 'transparent',
      borderColor: colors.primary,
      borderWidth: 3,
    },
    reasonContent: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    reasonText: {
      ...typography.styles.body,
      color: colors.text,
      marginLeft: 12,
      flex: 1,
    },
    selectedReasonText: {
      color: colors.text,
      fontWeight: "bold",
    },
    radioButton: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    selectedRadioButton: {
      borderColor: colors.primary,
    },
    radioButtonInner: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.primary,
    },
    buttonContainer: {
      flexDirection: "row",
      gap: 12,
    },
    cancelButton: {
      flex: 1,
    },
    confirmButton: {
      flex: 1,
    },
  });
