import type {
  AuthorizerPersonalInformationErrors,
  AuthorizerPersonalInformationForm,
} from '@/types';
import {
  hasOnlyNameCharacters,
  splitFullName,
  stripNonDigits,
  stripNonNameCharacters,
} from '@/utils/validation';

import { PERSONAL_INFORMATION_MAX_LENGTHS } from './fieldLengths';
import {
  personalInformationMessages,
  validateUaeMobileNumber,
} from './personalInformationValidation';

/** The same limits as the applicant's own name and mobile number. */
export const AUTHORIZER_PERSONAL_INFORMATION_MAX_LENGTHS = {
  fullName: PERSONAL_INFORMATION_MAX_LENGTHS.fullName,
  mobileNumber: PERSONAL_INFORMATION_MAX_LENGTHS.mobileNumberLocal,
  captchaAnswer: PERSONAL_INFORMATION_MAX_LENGTHS.captchaAnswer,
} as const;

export const authorizerPersonalInformationMessages = {
  approvalRequired: 'Please select whether to proceed with the card request.',
} as const;

/** Whether the authoriser chose to go ahead, which is when the details are asked for. */
export const isApproving = (values: AuthorizerPersonalInformationForm): boolean =>
  values.approval === 'Y';

/** Strips characters a field cannot contain, as the value is typed or pasted. */
export const sanitizeAuthorizerPersonalInformationValue = <
  TField extends keyof AuthorizerPersonalInformationForm,
>(
  field: TField,
  value: AuthorizerPersonalInformationForm[TField],
): AuthorizerPersonalInformationForm[TField] => {
  if (field === 'fullName') {
    return stripNonNameCharacters(value).slice(
      0,
      AUTHORIZER_PERSONAL_INFORMATION_MAX_LENGTHS.fullName,
    );
  }
  if (field === 'mobileNumber') {
    return stripNonDigits(value).slice(0, AUTHORIZER_PERSONAL_INFORMATION_MAX_LENGTHS.mobileNumber);
  }
  if (field === 'captchaAnswer') {
    // As on the applicant's screen: no spaces, and in capitals like the image.
    return value
      .replace(/\s/g, '')
      .toUpperCase()
      .slice(0, AUTHORIZER_PERSONAL_INFORMATION_MAX_LENGTHS.captchaAnswer);
  }
  return value;
};

/**
 * One message per invalid field; an empty object means it is valid. The title,
 * name and mobile number follow the applicant's own rules, and are only asked
 * for when the authoriser chooses to go ahead; the CAPTCHA always is.
 */
export const validateAuthorizerPersonalInformation = (
  values: AuthorizerPersonalInformationForm,
): AuthorizerPersonalInformationErrors => {
  const errors: AuthorizerPersonalInformationErrors = {};

  if (values.approval !== 'Y' && values.approval !== 'N') {
    errors.approval = authorizerPersonalInformationMessages.approvalRequired;
  }

  // Asked for either way: the answer goes to the service whether or not the
  // authoriser goes ahead.
  if (!values.captchaAnswer.trim()) {
    errors.captchaAnswer = personalInformationMessages.captchaRequired;
  }

  if (!isApproving(values)) {
    return errors;
  }

  if (!values.title) {
    errors.title = personalInformationMessages.title;
  }

  const { firstName, lastName } = splitFullName(values.fullName);
  if (!firstName) {
    errors.fullName = personalInformationMessages.fullNameRequired;
  } else if (!hasOnlyNameCharacters(values.fullName)) {
    errors.fullName = personalInformationMessages.nameCharacters;
  } else if (!lastName) {
    errors.fullName = personalInformationMessages.fullNameIncomplete;
  }

  const mobileError = validateUaeMobileNumber(values.mobileNumber);
  if (mobileError) {
    errors.mobileNumber = mobileError;
  }

  return errors;
};