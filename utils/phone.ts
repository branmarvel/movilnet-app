/**
 * Formats a 11-digit phone number string (e.g. "04161234567") into "0416-1234567".
 * Returns original string if length is not 11.
 */
export const formatPhoneNumber = (number: string): string => {
  if (number.length === 11) {
    return `${number.substring(0, 4)}-${number.substring(4)}`;
  }
  return number;
};
