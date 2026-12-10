import { AccessibilityInfo } from "react-native";

/**
 * Utility functions for accessibility support
 */

/**
 * Announces a message to screen readers
 * @param message - The message to announce
 */
export const announceForAccessibility = (message: string): void => {
  AccessibilityInfo.announceForAccessibility(message);
};

/**
 * Sets focus to a specific element by its React tag
 * @param elementTag - The React tag of the element
 */
export const setAccessibilityFocus = (elementTag: number): void => {
  AccessibilityInfo.setAccessibilityFocus(elementTag);
};

/**
 * Checks if a screen reader is currently running
 * @returns Promise that resolves to boolean indicating if screen reader is enabled
 */
export const isScreenReaderEnabled = (): Promise<boolean> => {
  return AccessibilityInfo.isScreenReaderEnabled();
};

/**
 * Generates semantic accessibility label for pet cards
 * @param petName - Name of the pet
 * @param species - Species of the pet
 * @param breed - Breed of the pet (optional)
 * @param age - Age description of the pet
 * @returns Formatted accessibility label
 */
export const generatePetCardLabel = (
  petName: string,
  species: string,
  breed?: string,
  age?: string
): string => {
  const breedText = breed ? `${breed} ` : "";
  const ageText = age ? `, ${age}` : "";
  return `${petName} the ${breedText}${species}${ageText}`;
};

/**
 * Generates semantic accessibility label for reminder cards
 * @param title - Reminder title
 * @param petName - Name of the pet
 * @param status - Status of the reminder (overdue, today, upcoming, completed)
 * @returns Formatted accessibility label
 */
export const generateReminderCardLabel = (
  title: string,
  petName: string,
  status: "overdue" | "today" | "upcoming" | "completed"
): string => {
  const statusText =
    status === "overdue"
      ? "Overdue"
      : status === "today"
      ? "Due today"
      : status === "completed"
      ? "Completed"
      : "Upcoming";
  return `${statusText} reminder: ${title} for ${petName}`;
};

/**
 * Creates accessible modal announcement when opening
 * @param modalTitle - Title of the modal
 * @param context - Additional context (optional)
 */
export const announceModalOpened = (
  modalTitle: string,
  context?: string
): void => {
  const message = context
    ? `${modalTitle} dialog opened. ${context}`
    : `${modalTitle} dialog opened`;
  announceForAccessibility(message);
};

/**
 * Creates accessible modal announcement when closing
 * @param modalTitle - Title of the modal
 */
export const announceModalClosed = (modalTitle: string): void => {
  announceForAccessibility(`${modalTitle} dialog closed`);
};

/**
 * Announces navigation changes
 * @param screenName - Name of the screen navigated to
 * @param additionalInfo - Additional context (optional)
 */
export const announceNavigation = (
  screenName: string,
  additionalInfo?: string
): void => {
  const message = additionalInfo
    ? `Navigated to ${screenName}. ${additionalInfo}`
    : `Navigated to ${screenName}`;
  announceForAccessibility(message);
};

/**
 * Formats accessibility state for toggle buttons
 * @param isToggled - Whether the toggle is on/off
 * @param label - Label for the toggle
 * @returns Accessibility state object
 */
export const getToggleAccessibilityState = (
  isToggled: boolean,
  label: string
) => ({
  checked: isToggled,
  expanded: isToggled,
});

/**
 * Gets appropriate accessibility role for interactive elements
 * @param elementType - Type of element
 * @returns Accessibility role string
 */
export const getAccessibilityRole = (
  elementType:
    | "button"
    | "link"
    | "tab"
    | "radio"
    | "checkbox"
    | "switch"
    | "dialog"
    | "alert"
): string => {
  return elementType;
};
