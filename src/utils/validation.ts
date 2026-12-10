import I18n from '@/src/i18n/i18n';

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (
  password: string
): { isValid: boolean; error?: string } => {
  if (password.length < 6) {
    return { isValid: false, error: I18n.t("errors.passwordTooShort") };
  }
  return { isValid: true };
};

export const validatePhoneNumber = (
  phone: string
): { isValid: boolean; error?: string } => {
  // Remove all non-digit characters
  const digitsOnly = phone.replace(/\D/g, "");

  if (digitsOnly.length !== 10) {
    return { isValid: false, error: I18n.t("validation.phoneNumberDigits") };
  }

  return { isValid: true };
};

export const formatPhoneNumber = (phone: string): string => {
  // Remove all non-digit characters
  const digitsOnly = phone.replace(/\D/g, "");

  // Format as (XXX) XXX-XXXX
  if (digitsOnly.length === 10) {
    return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(
      3,
      6
    )}-${digitsOnly.slice(6)}`;
  }

  return phone;
};
