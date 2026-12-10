// Utility function to remove undefined values from objects
export function cleanUndefinedValues(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(cleanUndefinedValues);

  const cleaned: any = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleaned[key] = cleanUndefinedValues(value);
    }
  }
  return cleaned;
}

// Utility function to safely convert Firestore timestamps or dates to Date objects
export function safeToDate(value: any): Date | undefined {
  if (!value) return undefined;

  // If it's an empty object or invalid value, return undefined
  if (
    typeof value === "object" &&
    value !== null &&
    !value.toDate &&
    !(value instanceof Date)
  ) {
    // Check if it's an empty object or object without date properties
    if (
      Object.keys(value).length === 0 ||
      (!value.toDate && !value.seconds && !value.nanoseconds)
    ) {
      return undefined;
    }
  }

  // If it's already a Date object, return it
  if (value instanceof Date) return value;

  // If it's a Firestore timestamp with toDate method, convert it
  if (value && typeof value.toDate === "function") {
    try {
      return value.toDate();
    } catch (error) {
      console.warn("Failed to convert timestamp to date:", error);
      return undefined;
    }
  }

  // If it's a string that can be parsed as a date
  if (typeof value === "string") {
    const parsed = new Date(value);
    return isNaN(parsed.getTime()) ? undefined : parsed;
  }

  // If it's a number (timestamp), convert it
  if (typeof value === "number") {
    return new Date(value);
  }

  // Don't log warnings for empty objects, just return undefined silently
  if (typeof value === "object" && Object.keys(value).length === 0) {
    return undefined;
  }

  console.warn("Unable to convert value to date:", value);
  return undefined;
}
