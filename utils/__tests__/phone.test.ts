import { formatPhoneNumber } from '../phone';

describe('formatPhoneNumber utility', () => {
  test('should format an 11-digit phone number correctly with a dash', () => {
    expect(formatPhoneNumber('04161234567')).toBe('0416-1234567');
    expect(formatPhoneNumber('04269876543')).toBe('0426-9876543');
  });

  test('should return the original string if length is not 11', () => {
    expect(formatPhoneNumber('123')).toBe('123');
    expect(formatPhoneNumber('0416123456')).toBe('0416123456');
    expect(formatPhoneNumber('041612345678')).toBe('041612345678');
    expect(formatPhoneNumber('')).toBe('');
  });
});
