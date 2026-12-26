/**
 * Pakistani mobile number validation and normalization helpers tailored for +92-prefixed inputs.
 * Handles entries starting with either `3XX` (10 digits) or `03XX` (11 digits), as well as
 * pasted `+92` / `0092` values, while rejecting non-Pakistani prefixes at input time.
 */

const PAK_MOBILE_REGEX = /^3(?:[0-4]\d|55|64|7\d)\d{7}$/;
const REPEATED_SUBSCRIBER_REGEX = /^(\d)\1{6}$/;

export interface PakistanMobileParseResult {
  valid: boolean;
  /** National 10-digit subscriber format: e.g. `319 1234567` */
  nationalFormatted: string;
  /** Display international format: e.g. `+92 319 1234567` */
  internationalFormatted: string;
  /** Canonical E.164 value: e.g. `+923191234567` */
  e164: string;
  error: string | null;
}

/** Strips any leading `+92`, `0092`, or `92` country prefix when a full Pakistani number is pasted. */
function stripCountryCode(rawValue: string, digitsOnly: string): string {
  const trimmed = rawValue.trim();
  if (trimmed.startsWith('+92')) {
    return digitsOnly.slice(2);
  }
  if (digitsOnly.startsWith('0092')) {
    return digitsOnly.slice(4);
  }
  if ((digitsOnly.startsWith('923') || digitsOnly.startsWith('9203')) && digitsOnly.length >= 11) {
    return digitsOnly.slice(2);
  }
  return digitsOnly;
}

/** Validates the mobile carrier prefix digits incrementally as a user types after `+92`. */
function clampValidMobilePrefix(digits: string): string {
  if (!digits) return '';

  const startsWithZero = digits[0] === '0';
  if (!startsWithZero && digits[0] !== '3') {
    return '';
  }

  if (startsWithZero) {
    // Expect `0` -> `3` -> `[0-7]` -> carrier fourth digit -> remaining 7 subscriber digits (11 total).
    if (digits.length >= 2 && digits[1] !== '3') {
      return '0';
    }
    if (digits.length >= 3 && !/[0-7]/.test(digits[2])) {
      return digits.slice(0, 2);
    }
    if (digits.length >= 4) {
      const third = digits[2];
      const fourth = digits[3];
      if (third === '5' && fourth !== '5') return digits.slice(0, 3);
      if (third === '6' && fourth !== '4') return digits.slice(0, 3);
    }
    return digits.slice(0, 11);
  }

  // Starts directly with `3`: `3` -> `[0-7]` -> carrier third digit -> 7 subscriber digits (10 total).
  if (digits.length >= 2 && !/[0-7]/.test(digits[1])) {
    return '3';
  }
  if (digits.length >= 3) {
    const second = digits[1];
    const third = digits[2];
    if (second === '5' && third !== '5') return digits.slice(0, 2);
    if (second === '6' && third !== '4') return digits.slice(0, 2);
  }
  return digits.slice(0, 10);
}

/**
 * Sanitizes live input for a `+92`-prefixed field, preserving leading `0` when the user types
 * `0319...` and accepting `319...` equally, while preventing wrong digits from being entered.
 */
export function sanitizePakistanPhoneInput(rawValue: string): string {
  const digitsOnly = rawValue.replace(/\D/g, '');
  if (!digitsOnly) return '';

  const stripped = stripCountryCode(rawValue, digitsOnly);
  const clamped = clampValidMobilePrefix(stripped);
  if (!clamped) return '';

  if (clamped.startsWith('0')) {
    return clamped.length > 4 ? `${clamped.slice(0, 4)} ${clamped.slice(4)}` : clamped;
  }
  return clamped.length > 3 ? `${clamped.slice(0, 3)} ${clamped.slice(3)}` : clamped;
}

/** Validates a Pakistani mobile input (accepts both `0319...` and `319...`, plus `+92...`). */
export function parsePakistanMobilePhone(rawValue: string): PakistanMobileParseResult {
  const digitsOnly = rawValue.replace(/\D/g, '');
  const stripped = stripCountryCode(rawValue, digitsOnly);
  const nationalTen = stripped.startsWith('0') ? stripped.slice(1) : stripped;

  if (!nationalTen) {
    return {
      valid: false,
      nationalFormatted: '',
      internationalFormatted: '',
      e164: '',
      error: 'Enter your Pakistani WhatsApp or mobile number (03XX or 3XX).',
    };
  }

  if (!nationalTen.startsWith('3')) {
    return {
      valid: false,
      nationalFormatted: nationalTen,
      internationalFormatted: '',
      e164: '',
      error: 'Pakistani mobile numbers start with 3XX or 03XX after +92.',
    };
  }

  if (nationalTen.length < 10) {
    return {
      valid: false,
      nationalFormatted: nationalTen,
      internationalFormatted: '',
      e164: '',
      error: 'Enter all 10 digits after +92 (e.g., 319 1234567).',
    };
  }

  const trimmedTen = nationalTen.slice(0, 10);
  if (!PAK_MOBILE_REGEX.test(trimmedTen)) {
    return {
      valid: false,
      nationalFormatted: `${trimmedTen.slice(0, 3)} ${trimmedTen.slice(3)}`,
      internationalFormatted: '',
      e164: '',
      error: 'Please enter a valid Pakistani mobile operator code (e.g., 300–349, 355, 364, 370).',
    };
  }

  const subscriberSeven = trimmedTen.slice(3);
  if (REPEATED_SUBSCRIBER_REGEX.test(subscriberSeven)) {
    return {
      valid: false,
      nationalFormatted: `${trimmedTen.slice(0, 3)} ${subscriberSeven}`,
      internationalFormatted: '',
      e164: '',
      error: 'Please enter a real mobile number rather than repeated digits.',
    };
  }

  const nationalFormatted = `${trimmedTen.slice(0, 3)} ${subscriberSeven}`;
  return {
    valid: true,
    nationalFormatted,
    internationalFormatted: `+92 ${nationalFormatted}`,
    e164: `+92${trimmedTen}`,
    error: null,
  };
}

/**
 * Converts a stored Pakistani phone number (e.g. `+92 319 1234567`, `03191234567`, `3191234567`)
 * into international digits (`923191234567`) for `https://wa.me/<digits>`.
 */
export function toWhatsAppDigits(rawPhone: string | null | undefined): string | null {
  if (!rawPhone) return null;
  const parsed = parsePakistanMobilePhone(rawPhone);
  if (parsed.valid) {
    return parsed.e164.slice(1);
  }
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.startsWith('0092') && digits.length >= 12) return digits.slice(2);
  if (digits.startsWith('92') && digits.length >= 11) return digits;
  if (digits.startsWith('03') && digits.length === 11) return `92${digits.slice(1)}`;
  if (digits.startsWith('3') && digits.length === 10) return `92${digits}`;
  return digits.length >= 10 ? digits : null;
}
