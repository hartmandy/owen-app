import DateTimePicker from "@react-native-community/datetimepicker";
import React from "react";
import {
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeTheme } from "../contexts/SafeThemeContext";

interface NativeDatePickerProps {
  visible: boolean;
  value: Date;
  mode?: "date" | "time" | "datetime";
  onConfirm: (date: Date) => void;
  onCancel: () => void;
  minimumDate?: Date;
  maximumDate?: Date;
  title?: string;
}

export function NativeDatePicker({
  visible,
  value,
  mode = "date",
  onConfirm,
  onCancel,
  minimumDate,
  maximumDate,
  title,
}: NativeDatePickerProps) {
  const { colors } = useSafeTheme();
  const [tempDate, setTempDate] = React.useState(value);

  const styles = getStyles(colors);

  React.useEffect(() => {
    if (visible) {
      setTempDate(value);
    }
  }, [visible, value]);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      // On Android, the picker closes automatically
      if (event.type === "set" && selectedDate) {
        onConfirm(selectedDate);
      } else {
        onCancel();
      }
    } else {
      // On iOS, we handle it in the modal
      if (selectedDate) {
        setTempDate(selectedDate);
      }
    }
  };

  const handleConfirm = () => {
    onConfirm(tempDate);
  };

  if (Platform.OS === "android") {
    // On Android, show the native picker directly
    return visible ? (
      <DateTimePicker
        value={value}
        mode={mode}
        display="default"
        onChange={handleDateChange}
        minimumDate={mode === "time" ? undefined : minimumDate}
        maximumDate={mode === "time" ? undefined : maximumDate}
        textColor={colors.text}
      />
    ) : null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onCancel}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.title}>{title || `Select ${mode}`}</Text>
            <TouchableOpacity onPress={handleConfirm}>
              <Text style={styles.confirmButton}>Done</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.pickerContainer}>
            <DateTimePicker
              value={tempDate}
              mode={mode}
              display="spinner"
              onChange={handleDateChange}
              minimumDate={mode === "time" ? undefined : minimumDate}
              maximumDate={mode === "time" ? undefined : maximumDate}
              style={styles.picker}
              textColor={colors.text}
              themeVariant="light"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const getStyles = (colors: any) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: "flex-end",
    },
    container: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      paddingBottom: 34,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    title: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.text,
    },
    cancelButton: {
      fontSize: 16,
      color: colors.textSecondary,
    },
    confirmButton: {
      fontSize: 16,
      color: colors.primary,
      fontWeight: "600",
    },
    pickerContainer: {
      paddingVertical: 20,
    },
    picker: {
      height: 200,
    },
  });
