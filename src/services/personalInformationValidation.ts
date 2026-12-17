import type { PersonalInformationErrors, PersonalInformationForm } from '@/types';
import {
  hasOnlyNameCharacters,
  isValidEmail,
  normalizeUaeMobile,
  splitFullName,
  stripNonDigits,
  stripNonNameCharacters,
} from '@/utils/validation';

import { PERSONAL_INFORMATION_MAX_LENGTHS as MAX } from './fieldLengths';

/** Every mobile number the journey accepts begins 50. */
const MOBILE_PREFIX = '50';
/** Seven digits in all, the `50` included: 50 12345. */
const MOBILE_LENGTH = 9;

const tooLong = (subject: string, max: number): string =>
  `${subject} must be ${String(max)} characters or fewer.`;

export const personalInformationMessages = {
  title: 'Title is required.',
  fullNameRequired: 'Full Name is required.',
  fullNameIncomplete: 'Please enter both your first and last name',
  fullNameTooLong: tooLong('Your name', MAX.fullName),
  nameCharacters: 'Only letters and spaces are allowed.',
  mobileRequired: 'Mobile Number is required.',
  mobilePrefix: `A mobile number starts with ${MOBILE_PREFIX}.`,
  mobileLength: `Enter all ${String(MOBILE_LENGTH)} digits, for example ${MOBILE_PREFIX} 123 4567.`,
  emailRequired: 'Email Address is required.',
  emailInvalid: 'Please enter a valid email address.',
  emailTooLong: tooLong('The email address', MAX.emailAddress),
  captchaRequired: 'Please enter the characters shown in the image.',
} as const;

/**
 * Whether what has been typed so far can still become a `50...` number: the
 * shorter of the two has to be a prefix of the other, so `5` passes while `4`
 * or `51` do not.
 */
const matchesMobilePrefix = (digits: string): boolean =>
  MOBILE_PREFIX.startsWith(digits.slice(0, MOBILE_PREFIX.length));

/**
 * The journey's UAE mobile number rule, shared by every screen that asks for
 * one. Returns the message to show, or undefined when the number is valid.
 */
export const validateUaeMobileNumber = (value: string): string | undefined => {
  const mobileNumber = normalizeUaeMobile(value);

  if (!mobileNumber) {
    return personalInformationMessages.mobileRequired;
  }
  // Before the length check, so a wrong first digit is called out at once
  // rather than hiding behind "enter a valid number" until the field is full.
  if (!matchesMobilePrefix(mobileNumber)) {
    return personalInformationMessages.mobilePrefix;
  }
  if (mobileNumber.length !== MOBILE_LENGTH) {
    return personalInformationMessages.mobileLength;
  }
  return undefined;
};

/**
 * Errors worth showing before the field is left, because the applicant can act
 * on them mid-entry. A wrong mobile prefix is the one such case: every other
 * message would only nag while a valid value is still being typed.
 */
export const isImmediateError = (
  field: keyof PersonalInformationForm,
  message: string,
): boolean => field === 'mobileNumber' && message === personalInformationMessages.mobilePrefix;

/**
 * Removes characters a field cannot contain, as the value is typed or pasted.
 * Keeping this next to the rules means the components stay presentational.
 */
export const sanitizePersonalInformationValue = <TField extends keyof PersonalInformationForm>(
  field: TField,
  value: PersonalInformationForm[TField],
): PersonalInformationForm[TField] => {
  if (typeof value !== 'string') {
    return value;
  }

  if (field === 'mobileNumber') {
    return stripNonDigits(value);
  }

  if (field === 'fullName') {
    return stripNonNameCharacters(value);
  }

  if (field === 'captchaAnswer') {
    // The image never shows a space, so one can only be a slip of the thumb.
    // The answer is in capitals, so whatever is typed is shown and sent that way.
    return value.replace(/\s/g, '').toUpperCase();
  }

  return value;
};

/** Returns one message per invalid field; an empty object means the form is valid. */
export const validatePersonalInformation = (
  values: PersonalInformationForm,
): PersonalInformationErrors => {
  const errors: PersonalInformationErrors = {};

  if (!values.title) {
    errors.title = personalInformationMessages.title;
  }

  const { firstName, lastName } = splitFullName(values.fullName);
  if (!firstName) {
    errors.fullName = personalInformationMessages.fullNameRequired;
  } else if (!hasOnlyNameCharacters(values.fullName)) {
    // Safety net: typing is filtered, this catches anything set another way.
    errors.fullName = personalInformationMessages.nameCharacters;
  } else if (!lastName) {
    errors.fullName = personalInformationMessages.fullNameIncomplete;
  } else if (values.fullName.trim().length > MAX.fullName) {
    errors.fullName = personalInformationMessages.fullNameTooLong;
  }

  const mobileError = validateUaeMobileNumber(values.mobileNumber);
  if (mobileError) {
    errors.mobileNumber = mobileError;
  }

  const emailAddress = values.emailAddress.trim();
  if (!emailAddress) {
    errors.emailAddress = personalInformationMessages.emailRequired;
  } else if (!isValidEmail(emailAddress)) {
    errors.emailAddress = personalInformationMessages.emailInvalid;
  } else if (emailAddress.length > MAX.emailAddress) {
    errors.emailAddress = personalInformationMessages.emailTooLong;
  }

  if (!values.captchaAnswer.trim()) {
    errors.captchaAnswer = personalInformationMessages.captchaRequired;
  }

  return errors;
};