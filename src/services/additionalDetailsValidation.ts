import type { AdditionalDetailsErrors, AdditionalDetailsForm } from '@/types';
import { stripNonDigits } from '@/utils/validation';

/** A US TIN (SSN or EIN) is nine digits. */
export const US_TIN_LENGTH = 9;
/** Long enough for any national format; the API takes a plain string. */
export const OTHER_TIN_MAX_LENGTH = 30;
/** Free text explaining a missing TIN. */
export const REASON_FOR_NO_TIN_MAX_LENGTH = 250;

export const additionalDetailsMessages = {
  usPersonRequired: 'Please answer whether you are a U.S. person.',
  tinNumberRequired: 'TIN Number is required.',
  tinNumberLength: `Enter all ${String(US_TIN_LENGTH)} digits of your TIN number.`,
  otherTaxResidencyRequired: 'Please answer whether you are a tax resident elsewhere.',
  taxCountryRequired: 'Please select the country.',
  otherCountryTinRequired: 'Please answer whether you have that country’s TIN number.',
  otherCountryTinNumberRequired: 'TIN Number is required.',
  reasonForNoTinRequired: 'Reason is required.',
  declarationRequired: 'Please accept the declaration to continue.',
} as const;

/** Strips characters a field cannot contain, as the value is typed or pasted. */
export const sanitizeAdditionalDetailsValue = <TField extends keyof AdditionalDetailsForm>(
  field: TField,
  value: AdditionalDetailsForm[TField],
): AdditionalDetailsForm[TField] => {
  if (typeof value !== 'string') {
    return value;
  }

  // The US TIN is a number: nothing but digits ever reaches the state.
  if (field === 'tinNumber') {
    return stripNonDigits(value).slice(0, US_TIN_LENGTH) as AdditionalDetailsForm[TField];
  }

  // Other countries issue TINs that contain letters, so only the length is
  // capped here - see `otherCountryTinNumber` in the validator.
  if (field === 'otherCountryTinNumber') {
    return value.slice(0, OTHER_TIN_MAX_LENGTH) as AdditionalDetailsForm[TField];
  }

  if (field === 'reasonForNoTin') {
    return value.slice(0, REASON_FOR_NO_TIN_MAX_LENGTH) as AdditionalDetailsForm[TField];
  }

  return value;
};

/**
 * One message per invalid field. A branch that is not on screen is not checked,
 * so answering "No" never blocks Continue on a field the applicant cannot see.
 */
export const validateAdditionalDetails = (
  values: AdditionalDetailsForm,
): AdditionalDetailsErrors => {
  const errors: AdditionalDetailsErrors = {};

  if (values.usPerson !== 'Y' && values.usPerson !== 'N') {
    errors.usPerson = additionalDetailsMessages.usPersonRequired;
  }

  if (values.usPerson === 'Y') {
    const tin = stripNonDigits(values.tinNumber);
    if (!tin) {
      errors.tinNumber = additionalDetailsMessages.tinNumberRequired;
    } else if (tin.length !== US_TIN_LENGTH) {
      errors.tinNumber = additionalDetailsMessages.tinNumberLength;
    }
  }

  if (values.otherTaxResidency !== 'Y' && values.otherTaxResidency !== 'N') {
    errors.otherTaxResidency = additionalDetailsMessages.otherTaxResidencyRequired;
  }

  if (values.otherTaxResidency === 'Y') {
    if (!values.taxCountry) {
      errors.taxCountry = additionalDetailsMessages.taxCountryRequired;
    }

    if (values.otherCountryTin !== 'Y' && values.otherCountryTin !== 'N') {
      errors.otherCountryTin = additionalDetailsMessages.otherCountryTinRequired;
    }

    if (values.otherCountryTin === 'Y' && !values.otherCountryTinNumber.trim()) {
      errors.otherCountryTinNumber = additionalDetailsMessages.otherCountryTinNumberRequired;
    }
  }

  // Answering "No" to having a TIN asks why instead.
  if (values.otherCountryTin === 'N' && !values.reasonForNoTin.trim()) {
    errors.reasonForNoTin = additionalDetailsMessages.reasonForNoTinRequired;
  }

  if (!values.hasDeclared) {
    errors.hasDeclared = additionalDetailsMessages.declarationRequired;
  }

  return errors;
};
