import type { AuthorisedSignatoryErrors, AuthorisedSignatoryForm } from '@/types';
import {
  hasOnlyNameCharacters,
  isValidEmail,
  stripNonDigits,
  stripNonNameCharacters,
} from '@/utils/validation';

import { PERSONAL_INFORMATION_MAX_LENGTHS } from './fieldLengths';
import { personalInformationMessages, validateUaeMobileNumber } from './personalInformationValidation';

/** The same limits as the applicant's own name, email and mobile number. */
export const AUTHORISED_SIGNATORY_MAX_LENGTHS = {
  name: PERSONAL_INFORMATION_MAX_LENGTHS.fullName,
  emailAddress: PERSONAL_INFORMATION_MAX_LENGTHS.emailAddress,
  mobileNumber: PERSONAL_INFORMATION_MAX_LENGTHS.mobileNumberLocal,
} as const;

export const authorisedSignatoryMessages = {
  nameRequired: 'Authorised Signatory Name is required.',
  nameCharacters: 'Only letters and spaces are allowed.',
  emailRequired: 'Authorized Signatory Email ID is required.',
  emailInvalid: 'Please enter a valid email address.',
} as const;

/**
 * As on Personal Information: a mobile number with the wrong first digit is
 * called out as it is typed, not only once the field is left.
 */
export const isImmediateSignatoryError = (
  field: keyof AuthorisedSignatoryForm,
  message: string,
): boolean => field === 'mobileNumber' && message === personalInformationMessages.mobilePrefix;

/** Strips characters a field cannot contain, as the value is typed or pasted. */
export const sanitizeAuthorisedSignatoryValue = <TField extends keyof AuthorisedSignatoryForm>(
  field: TField,
  value: AuthorisedSignatoryForm[TField],
): AuthorisedSignatoryForm[TField] => {
  const cleaned =
    field === 'name'
      ? stripNonNameCharacters(value)
      : field === 'mobileNumber'
        ? stripNonDigits(value)
        : value;

  return cleaned.slice(0, AUTHORISED_SIGNATORY_MAX_LENGTHS[field]);
};

/** Returns one message per invalid field; an empty object means it is valid. */
export const validateAuthorisedSignatory = (
  values: AuthorisedSignatoryForm,
): AuthorisedSignatoryErrors => {
  const errors: AuthorisedSignatoryErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = authorisedSignatoryMessages.nameRequired;
  } else if (!hasOnlyNameCharacters(name)) {
    errors.name = authorisedSignatoryMessages.nameCharacters;
  }

  const emailAddress = values.emailAddress.trim();
  if (!emailAddress) {
    errors.emailAddress = authorisedSignatoryMessages.emailRequired;
  } else if (!isValidEmail(emailAddress)) {
    errors.emailAddress = authorisedSignatoryMessages.emailInvalid;
  }

  const mobileError = validateUaeMobileNumber(values.mobileNumber);
  if (mobileError) {
    errors.mobileNumber = mobileError;
  }

  return errors;
};