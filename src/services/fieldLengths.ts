import type { PersonalInformationForm } from '@/types';

/**
 * Maximum lengths from the personal information field specification.
 * Single source of truth for the `maxLength` on the inputs and for validation.
 */
export const PERSONAL_INFORMATION_MAX_LENGTHS = {
  /** title_code - dropdown */
  title: 10,
  /** first_last_name */
  fullName: 200,
  /** alias_name */
  aliasName: 100,
  /** gender_code */
  gender: 10,
  /** place_of_birth */
  placeOfBirth: 100,
  /** nationality_code - ISO 3166-1 alpha-3 */
  nationality: 3,
  /** dual_nationality_country_codes - combined length of the selected codes */
  dualNationalityCountries: 500,
  /** place_of_residence_code - dropdown */
  placeOfResidence: 10,
  /** mobile_number, including the dial code */
  mobileNumber: 20,
  /**
   * What the user may type: the field holds the local part only and `+971`
   * is added when the payload is built.
   */
  mobileNumberLocal: 16,
  /** email_address */
  emailAddress: 320,
  /** captcha_answer - a few characters read off the image */
  captchaAnswer: 6,
} as const;

/** Maximum lengths for the Emirates ID details step. */
export const EID_DETAILS_MAX_LENGTHS = {
  fullName: 200,
  /** Exactly 15 digits, so this is both the cap and the required length. */
  eidNumber: 15,
  arabicName: 200,
  profession: 100,
  countryOfBirth: 3,
  aliasName: 100,
  placeOfResidence: 100,
  /** Combined length of the selected country codes. */
  dualNationalityCountries: 500,
} as const;

/** Separator assumed when the selected country codes are sent as one string. */
export const COUNTRY_CODE_SEPARATOR = ',';

/**
 * Caps for the free-text fields, keyed by form field. Applied both as the
 * input's `maxLength` and when the value enters state, so a paste, autofill or
 * programmatic change cannot push past the limit either.
 */
export const TEXT_FIELD_MAX_LENGTHS: Partial<Record<keyof PersonalInformationForm, number>> = {
  fullName: PERSONAL_INFORMATION_MAX_LENGTHS.fullName,
  mobileNumber: PERSONAL_INFORMATION_MAX_LENGTHS.mobileNumberLocal,
  emailAddress: PERSONAL_INFORMATION_MAX_LENGTHS.emailAddress,
  captchaAnswer: PERSONAL_INFORMATION_MAX_LENGTHS.captchaAnswer,
};