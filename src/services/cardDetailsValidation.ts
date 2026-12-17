import type { CardDetailsErrors, CardDetailsForm } from '@/types';
import { hasOnlyNameCharacters } from '@/utils/validation';

import { cardDetailsContent } from './cardDetailsContent';
import { isCorporateJourney } from './sessionCodes';

const EMBOSSED_NAME_MAX = cardDetailsContent.embossedName.maxLength;
const COMPANY_EMBOSSED_NAME_MAX = cardDetailsContent.companyEmbossedName.maxLength;

export const cardDetailsMessages = {
  embossedNameRequired: 'Embossed Name is required.',
  companyEmbossedNameRequired: 'Company Embossing Name is required.',
  companyEmbossedNameLength: `Keep the company name to ${String(
    COMPANY_EMBOSSED_NAME_MAX,
  )} characters or fewer.`,
  embossedNameCharacters: 'Only letters and spaces are allowed.',
  embossedNameLength: `Keep the name to ${String(EMBOSSED_NAME_MAX)} characters or fewer.`,
  languageRequired: 'Please choose a language for communication.',
  addressLine1Required: 'Address 1 is required.',
  addressLine2Required: 'Address 2 is required.',
  cityRequired: 'City is required.',
  emirateRequired: 'Emirate is required.',
} as const;

/** Strips characters a field cannot contain, as the value is typed or pasted. */
export const sanitizeCardDetailsValue = <TField extends keyof CardDetailsForm>(
  field: TField,
  value: CardDetailsForm[TField],
): CardDetailsForm[TField] => {
  if (field === 'embossedName') {
    return value.slice(0, EMBOSSED_NAME_MAX);
  }

  if (field === 'companyEmbossedName') {
    return value.slice(0, COMPANY_EMBOSSED_NAME_MAX);
  }

  return value;
};

/** One message per invalid field; an empty object means the form is valid. */
export const validateCardDetails = (values: CardDetailsForm): CardDetailsErrors => {
  const errors: CardDetailsErrors = {};

  const embossedName = values.embossedName.trim();
  if (!embossedName) {
    errors.embossedName = cardDetailsMessages.embossedNameRequired;
  } else if (!hasOnlyNameCharacters(embossedName)) {
    errors.embossedName = cardDetailsMessages.embossedNameCharacters;
  } else if (embossedName.length > EMBOSSED_NAME_MAX) {
    errors.embossedName = cardDetailsMessages.embossedNameLength;
  }

  // The company name is printed beside the applicant's on a corporate card,
  // so it is only asked for - and only required - on that journey.
  if (isCorporateJourney()) {
    const companyEmbossedName = values.companyEmbossedName.trim();

    if (!companyEmbossedName) {
      errors.companyEmbossedName = cardDetailsMessages.companyEmbossedNameRequired;
    } else if (!hasOnlyNameCharacters(companyEmbossedName)) {
      errors.companyEmbossedName = cardDetailsMessages.embossedNameCharacters;
    } else if (companyEmbossedName.length > COMPANY_EMBOSSED_NAME_MAX) {
      errors.companyEmbossedName = cardDetailsMessages.companyEmbossedNameLength;
    }
  }

  if (!values.language) {
    errors.language = cardDetailsMessages.languageRequired;
  }

  if (!values.addressLine1.trim()) {
    errors.addressLine1 = cardDetailsMessages.addressLine1Required;
  }

  if (!values.addressLine2.trim()) {
    errors.addressLine2 = cardDetailsMessages.addressLine2Required;
  }

  // Address 3 and 4 carry no asterisk in the design, so they stay optional.

  if (!values.city.trim()) {
    errors.city = cardDetailsMessages.cityRequired;
  }

  if (!values.emirate) {
    errors.emirate = cardDetailsMessages.emirateRequired;
  }

  return errors;
};