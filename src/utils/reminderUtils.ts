import { Reminder } from '@/src/types';
import { lightColors } from '@/src/constants/colors';

type Colors = typeof lightColors;

export const getReminderTypeIcon = (type: Reminder["type"]): string => {
  switch (type) {
    case "vet_appointment":
      return "medical";
    case "medication":
      return "medical-outline";
    case "flea_tick":
      return "bug";
    case "grooming":
      return "cut";
    case "vaccination":
      return "shield-checkmark";
    case "birthday":
      return "gift";
    default:
      return "ellipsis-horizontal";
  }
};

export const getReminderTypeColor = (type: Reminder["type"], colors: Colors = lightColors): string => {
  switch (type) {
    case "vet_appointment":
      return colors.reminderVet;
    case "medication":
      return colors.reminderMedication;
    case "flea_tick":
      return colors.reminderFleaTick;
    case "grooming":
      return colors.reminderGrooming;
    case "vaccination":
      return colors.reminderVaccination;
    case "birthday":
      return colors.reminderBirthday;
    default:
      return colors.reminderOther;
  }
};