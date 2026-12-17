/** Everything after the first space is the last name: "Ahmed Al Mansoori". */
export const splitFullName = (fullName: string): { firstName: string; lastName: string } => {
  const [firstName = '', ...rest] = fullName.trim().split(/\s+/);
  return { firstName, lastName: rest.join(' ') };
};

export const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value.trim());

/**
 * Characters real names are written with: letters from any script (so Arabic
 * and accented spellings work), plus spaces, apostrophes, hyphens and stops.
 */
const NAME_CHARACTERS = /[\p{L}\p{M} '.-]/u;
const NON_NAME_CHARACTERS = /[^\p{L}\p{M} '.-]/gu;

/** Drops anything that cannot appear in a name, e.g. digits. */
export const stripNonNameCharacters = (value: string): string =>
  value.replace(NON_NAME_CHARACTERS, '');

export const hasOnlyNameCharacters = (value: string): boolean =>
  value.split('').every((character) => NAME_CHARACTERS.test(character));

/** Keeps digits only - used to keep letters out of the phone field. */
export const stripNonDigits = (value: string): string => value.replace(/\D/g, '');

/**
 * True for a value the service sent back masked, e.g. `7938*******7225` or
 * `AE23************1000123`. Such a value is shown so the applicant recognises
 * it, but it can never be posted back as the real number.
 */
export const isMaskedValue = (value: string): boolean => value.includes('*');

/** Strips spaces, dashes, a leading zero and any +971 / 971 country prefix. */
export const normalizeUaeMobile = (value: string): string =>
  value
    .replace(/[\s\-()]/g, '')
    .replace(/^\+?971/, '')
    .replace(/^0/, '');

/** UAE mobile numbers are nine digits starting with 5, e.g. 501234567. */
export const isValidUaeMobile = (value: string): boolean =>
  /^5\d{8}$/.test(normalizeUaeMobile(value));

/**
 * Masks the local part of an address the way the verification screens show it:
 * `ahmed.almansoori@example.com` -> `ah************ri@example.com`.
 */
export const maskEmail = (email: string): string => {
  const trimmed = email.trim();
  const atIndex = trimmed.lastIndexOf('@');

  if (atIndex < 1) {
    return trimmed;
  }

  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex);

  if (local.length <= 4) {
    return `${local.slice(0, 1)}${'*'.repeat(Math.max(local.length - 1, 1))}${domain}`;
  }

  return `${local.slice(0, 2)}${'*'.repeat(local.length - 4)}${local.slice(-2)}${domain}`;
};

/**
 * Masks a UAE mobile the way the service does on its own responses:
 * `0501234567` -> `+9715****4567`.
 */
export const maskUaeMobile = (value: string): string => {
  const digits = normalizeUaeMobile(value);

  if (digits.length < 5) {
    return value.trim();
  }

  return `+971${digits.slice(0, 1)}${'*'.repeat(digits.length - 5)}${digits.slice(-4)}`;
};
