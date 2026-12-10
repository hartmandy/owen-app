import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
} from 'react-native';
import { Button } from './Button';
import { useSafeTheme } from '../contexts/SafeThemeContext';
import { typography } from '../constants/typography';
import I18n from '../i18n/i18n';
import { Ionicons } from '@expo/vector-icons';

interface CondolencesModalProps {
  visible: boolean;
  petName: string;
  onClose: () => void;
}

export function CondolencesModal({ visible, petName, onClose }: CondolencesModalProps) {
  const { colors, isDark } = useSafeTheme();
  const styles = createStyles(colors, isDark);
  
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.iconContainer}>
            <Ionicons name="heart" size={48} color={colors.error} />
          </View>
          
          <Text style={styles.title}>
            {I18n.t('pets.condolences.title')}
          </Text>
          
          <Text style={styles.message}>
            {I18n.t('pets.condolences.message', { petName })}
          </Text>
          
          <Text style={styles.subtitle}>
            {I18n.t('pets.condolences.subtitle', { petName })}
          </Text>

          <Button
            title={I18n.t('pets.condolences.close')}
            onPress={onClose}
            style={styles.closeButton}
          />
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContainer: {
    backgroundColor: isDark ? '#000000' : '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 24,
  },
  title: {
    ...typography.styles.h3,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  message: {
    ...typography.styles.body,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 24,
  },
  subtitle: {
    ...typography.styles.bodySmall,
    color: colors.secondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 20,
  },
  closeButton: {
    width: '100%',
  },
});