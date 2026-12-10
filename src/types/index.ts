export interface User {
  id: string;
  name: string;
  email: string;
  appleUserId?: string;
  languagePreference?: string;
  legacyAccess?: boolean;
  legacyAccessGrantedAt?: Date;
  linkedSubscriptionCodeId?: string;
  subscription?: UserSubscription;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSubscription {
  tier: 'household' | 'unlimited';
  isActive: boolean;
  expirationDate?: Date;
  productId?: string;
  originalTransactionId?: string;
  purchaseDate?: Date;
  autoRenew?: boolean;
}

export interface Pet {
  id: string;
  userId: string;
  name: string;
  species: "dog" | "cat" | "bird" | "rabbit" | "fish" | "reptile" | "other";
  customSpecies?: string;
  breed?: string;
  dateOfBirth?: Date;
  gender: "male" | "female" | "unknown";
  weight?: number;
  weightUnit?: "lbs" | "kg";
  color?: string;
  markings?: string;
  microchipNumber?: string;
  photoUri?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  veterinarianName?: string;
  veterinarianPhone?: string;
  veterinarianAddress?: string;
  insuranceName?: string;
  insuranceNumber?: string;
  insurancePolicyNumber?: string;
  allergies?: string;
  medications?: string;
  specialNeeds?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VetAppointment {
  id: string;
  petId: string;
  vetClinicName: string;
  vetName?: string;
  appointmentDate: Date;
  reason: string;
  notes?: string;
  reminderTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Medication {
  id: string;
  petId: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: Date;
  endDate?: Date;
  prescribedBy?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Reminder {
  id: string;
  petId: string; // Keep for backwards compatibility
  petIds?: string[]; // Multiple pets support
  type:
    | "vet_appointment"
    | "medication"
    | "flea_tick"
    | "grooming"
    | "vaccination"
    | "birthday"
    | "other";
  title: string;
  description?: string;
  dueDate: Date;
  reminderTime?: Date; // When to send the notification (can be before dueDate)
  isCompleted: boolean;
  isRecurring: boolean;
  recurringInterval?: "daily" | "weekly" | "monthly" | "yearly" | "custom";
  customIntervalDays?: number;
  notificationId?: string;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReminderHistory {
  id: string;
  reminderId: string;
  action: "completed" | "skipped" | "uncompleted";
  actionDate: Date;
  notes?: string;
}

export interface VetRecord {
  id: string;
  petId: string;
  appointmentId?: string;
  category:
    | "vaccination"
    | "medical_history"
    | "lab_results"
    | "insurance"
    | "prescription"
    | "other";
  title: string;
  description?: string;
  recordDate: Date;
  // File attachment fields
  fileName?: string;
  originalName?: string;
  fileType?: string;
  fileSize?: number;
  filePath?: string;
  thumbnailPath?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VetDocument {
  id: string;
  vetRecordId: string;
  fileName: string;
  originalName: string;
  fileType: string;
  fileSize: number;
  filePath: string;
  thumbnailPath?: string;
  uploadDate: Date;
}

export interface SubscriptionCode {
  id: string;
  code: string;
  ownerUserId: string;
  ownerName?: string;
  redeemedByUserId?: string;
  createdAt: Date;
  redeemedAt?: Date;
  revokedAt?: Date;
}
