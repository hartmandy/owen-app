/**
 * Utility functions for generating unique IDs
 */

/**
 * Generates a UUID v4 string
 * Based on RFC 4122: https://tools.ietf.org/html/rfc4122
 */
export function generateId(): string {
  // Use crypto.getRandomValues if available, otherwise fall back to Math.random
  const getRandomValues = (() => {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      return (array: Uint8Array) => crypto.getRandomValues(array);
    }
    // Fallback for environments without crypto.getRandomValues
    return (array: Uint8Array) => {
      for (let i = 0; i < array.length; i++) {
        array[i] = Math.floor(Math.random() * 256);
      }
      return array;
    };
  })();

  const bytes = new Uint8Array(16);
  getRandomValues(bytes);

  // Set version (4) and variant bits according to RFC 4122
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // Version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // Variant 10

  // Convert to hex string with dashes
  const hex = Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

  return [
    hex.substring(0, 8),
    hex.substring(8, 12),
    hex.substring(12, 16),
    hex.substring(16, 20),
    hex.substring(20, 32)
  ].join('-');
}

/**
 * Generates a shorter unique ID for cases where full UUID is not needed
 * Format: timestamp + random string (e.g., "1642780800000-abc123")
 */
export function generateShortId(): string {
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 15);
  return `${timestamp}-${randomStr}`;
}

/**
 * Validates if a string is a valid UUID format
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}