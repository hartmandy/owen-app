import { Button } from "@/src/components/Button";
import { Input } from "@/src/components/Input";
import I18n from "@/src/i18n/i18n";
import { ProfileScreenStyles } from "@/src/screens/ProfileScreen.styles";
import { ThemeColors } from "@/src/types/theme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";

interface EditNameModalProps {
  styles: ProfileScreenStyles;
  colors: ThemeColors;
  visible: boolean;
  editingName: string;
  setEditingName: (value: string) => void;
  savingName: boolean;
  onClose: () => void;
  onSave: () => void;
}

export function EditNameModal({
  styles,
  colors,
  visible,
  editingName,
  setEditingName,
  savingName,
  onClose,
  onSave,
}: EditNameModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {I18n.t("profile.editName")}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.secondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.modalBody}>
            <Input
              label={I18n.t("profile.name")}
              placeholder={I18n.t("profile.enterYourName")}
              value={editingName}
              onChangeText={setEditingName}
              autoFocus
            />
          </View>

          <View style={styles.modalActions}>
            <Button
              title={I18n.t("common.cancel")}
              onPress={onClose}
              variant="secondary"
              style={styles.cancelButton}
            />
            <Button
              title={I18n.t("common.save")}
              onPress={onSave}
              loading={savingName}
              disabled={!editingName.trim() || savingName}
              style={styles.saveButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
