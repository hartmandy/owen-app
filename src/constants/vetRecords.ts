import I18n from "../i18n/i18n";
import { lightColors } from "./colors";

type Colors = typeof lightColors;

export const VET_RECORD_CATEGORIES = [
  { id: "other", label: "General", icon: "document-text" },
  { id: "vaccination", label: "Vaccination", icon: "shield-checkmark" },
  { id: "prescription", label: "Prescription", icon: "medical" },
  { id: "medical_history", label: "Medical History", icon: "medical-outline" },
  { id: "lab_results", label: "Lab Results", icon: "analytics" },
  { id: "insurance", label: "Insurance", icon: "shield-outline" },
] as const;

export const getCategoryIcon = (category: string): string => {
  const categoryMap: Record<string, string> = {
    vaccination: "shield-checkmark",
    medical_history: "medical-outline",
    lab_results: "analytics",
    insurance: "shield-outline",
    prescription: "medical",
    other: "document-text",
  };
  return categoryMap[category] || "document-text";
};

export const getCategoryColor = (
  category: string,
  colors: Colors = lightColors
): string => {
  const categoryColorMap: Record<string, string> = {
    vaccination: colors.reminderVaccination, // Blue
    prescription: colors.reminderMedication, // Green
    medical_history: colors.reminderVet, // Red
    lab_results: colors.reminderVet, // Red
    insurance: colors.reminderOther, // Gray
    other: colors.reminderOther, // Gray
  };
  return categoryColorMap[category] || colors.reminderOther;
};

export const getCategoryLabel = (category: string): string => {
  const categoryMap: Record<string, string> = {
    vaccination: I18n.t("vetRecords.categories.vaccination"),
    medical_history: I18n.t("vetRecords.categories.medicalHistory"),
    lab_results: I18n.t("vetRecords.categories.labResults"),
    insurance: I18n.t("vetRecords.categories.insurance"),
    prescription: I18n.t("vetRecords.categories.prescription"),
    other: I18n.t("vetRecords.categories.general"),
  };
  return categoryMap[category] || category;
};
