import type { EidDetailsErrors, EidDetailsForm } from '@/types';
import {
  latestDateOfBirth,
  parseDateValue,
  startOfToday,
  toDateInputValue,
} from '@/utils/dates';
import {
  hasOnlyNameCharacters,
  isMaskedValue,
  splitFullName,
  stripNonDigits,
  stripNonNameCharacters,
} from '@/utils/validation';

import { eidDocumentRules } from './eidDetailsContent';
import { EID_DETAILS_MAX_LENGTHS as MAX } from './fieldLengths';

const ARABIC_LETTERS = /^[\p{Script=Arabic}\p{M} '.-]+$/u;

/** Every Emirates ID number begins 784. */
const EMIRATES_ID_PREFIX = '784';

export const eidDetailsMessages = {
  frontDocument: 'Emirates ID - Front is required.',
  backDocument: 'Emirates ID - Back is required.',
  sameDocument: 'Front and back documents cannot be the same file.',
  fileType: `Upload a ${eidDocumentRules.extensions.join(', ').toUpperCase()} file.`,
  fileSize: `The file must be ${eidDocumentRules.maxSizeLabel} or smaller.`,
  fullNameRequired: 'First and Last Name is required.',
  fullNameIncomplete: 'Please enter both your first and last name',
  nameCharacters: 'Only letters and spaces are allowed.',
  eidNumberRequired: 'Emirates ID Number is required.',
  eidNumberLength: `Enter the ${String(MAX.eidNumber)} digits of your Emirates ID number.`,
  eidNumberPrefix: `An Emirates ID number starts with ${EMIRATES_ID_PREFIX}.`,
  eidNumberMasked: 'Please re-enter your full Emirates ID number.',
  arabicNameScript: 'Enter the name in Arabic.',
  dateOfBirthRequired: 'Date of Birth is required.',
  dateOfBirthFuture: 'Date of Birth must be in the past.',
  dateOfBirthMinAge: 'You must be at least 18 years old to apply.',
  expiryDateRequired: 'Expiry Date is required.',
  expiryDatePast: 'Expiry Date must be in the future.',
  professionRequired: 'Profession is required.',
  countryOfBirthRequired: 'Country of birth is required.',
  genderRequired: 'Please select your gender.',
  placeOfResidenceRequired: 'Place of Residence is required.',
  dualNationalityRequired: 'Please answer whether you have dual nationality.',
  dualNationalityCountriesRequired: 'Please select at least one country.',
} as const;

// The age rule and the date formatting live in `utils/dates`, so this screen
// and the sponsor's date of birth on Financial Details cannot drift apart.
export { maxDateOfBirth } from '@/utils/dates';

/** Earliest expiry the picker offers: tomorrow. */
export const minExpiryDate = (): string => {
  const tomorrow = startOfToday();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return toDateInputValue(tomorrow);
};

/**
 * Whether what has been typed so far can still become a `784...` number: `7`
 * and `78` pass, while `1` or `785` do not.
 */
const matchesEmiratesIdPrefix = (digits: string): boolean =>
  EMIRATES_ID_PREFIX.startsWith(digits.slice(0, EMIRATES_ID_PREFIX.length));

/**
 * Errors worth showing before the field is left, because the applicant can act
 * on them mid-entry. A wrong Emirates ID prefix is the one such case: every
 * other message would only nag while a valid value is still being typed.
 */
export const isImmediateError = (field: keyof EidDetailsForm, message: string): boolean =>
  field === 'eidNumber' && message === eidDetailsMessages.eidNumberPrefix;

/** Rejects a chosen file on type or size; null means it is acceptable. */
export const validateDocument = (file: File | null, requiredMessage: string): string | null => {
  if (!file) {
    return requiredMessage;
  }

  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!(eidDocumentRules.extensions as readonly string[]).includes(extension)) {
    return eidDetailsMessages.fileType;
  }

  if (file.size > eidDocumentRules.maxSizeBytes) {
    return eidDetailsMessages.fileSize;
  }

  return null;
};

/** Strips characters a field cannot contain, as the value is typed or pasted. */
export const sanitizeEidDetailsValue = <TField extends keyof EidDetailsForm>(
  field: TField,
  value: EidDetailsForm[TField],
): EidDetailsForm[TField] => {
  if (typeof value !== 'string') {
    return value;
  }

  if (field === 'eidNumber') {
    // Editing part of a masked number starts the field over: its digits could
    // not be merged into a real number.
    if (isMaskedValue(value)) {
      return '' as EidDetailsForm[TField];
    }
    return stripNonDigits(value).slice(0, MAX.eidNumber) as EidDetailsForm[TField];
  }

  if (
    field === 'fullName' ||
    field === 'arabicName' ||
    field === 'profession' ||
    field === 'aliasName' ||
    field === 'placeOfResidence'
  ) {
    return stripNonNameCharacters(value) as EidDetailsForm[TField];
  }

  return value;
};

/** Returns one message per invalid field; an empty object means it is valid. */
export const validateEidDetails = (values: EidDetailsForm): EidDetailsErrors => {
  const errors: EidDetailsErrors = {};

  const frontError = validateDocument(values.frontDocument, eidDetailsMessages.frontDocument);
  if (frontError) {
    errors.frontDocument = frontError;
  }

  const backError = validateDocument(values.backDocument, eidDetailsMessages.backDocument);
  if (backError) {
    errors.backDocument = backError;
  } else if (values.frontDocument && values.backDocument) {
    // If both are present, ensure they aren't the exact same file
    if (
      values.frontDocument.name === values.backDocument.name &&
      values.frontDocument.size === values.backDocument.size &&
      values.frontDocument.lastModified === values.backDocument.lastModified
    ) {
      errors.backDocument = eidDetailsMessages.sameDocument;
    }
  }

  const { firstName, lastName } = splitFullName(values.fullName);
  if (!firstName) {
    errors.fullName = eidDetailsMessages.fullNameRequired;
  } else if (!hasOnlyNameCharacters(values.fullName)) {
    errors.fullName = eidDetailsMessages.nameCharacters;
  } else if (!lastName) {
    errors.fullName = eidDetailsMessages.fullNameIncomplete;
  }

  const eidNumber = stripNonDigits(values.eidNumber);
  if (isMaskedValue(values.eidNumber)) {
    // Shown from the read-back; the real number has to be typed to continue.
    errors.eidNumber = eidDetailsMessages.eidNumberMasked;
  } else if (!eidNumber) {
    errors.eidNumber = eidDetailsMessages.eidNumberRequired;
  } else if (!matchesEmiratesIdPrefix(eidNumber)) {
    // Before the length check, so a wrong first digit is called out at once
    // rather than hiding behind "enter 15 digits" until the field is full.
    errors.eidNumber = eidDetailsMessages.eidNumberPrefix;
  } else if (eidNumber.length !== MAX.eidNumber) {
    errors.eidNumber = eidDetailsMessages.eidNumberLength;
  }

  // Optional, but if given it has to actually be Arabic.
  const arabicName = values.arabicName.trim();
  if (arabicName && !ARABIC_LETTERS.test(arabicName)) {
    errors.arabicName = eidDetailsMessages.arabicNameScript;
  }

  const dateOfBirth = parseDateValue(values.dateOfBirth);
  if (!values.dateOfBirth || !dateOfBirth) {
    errors.dateOfBirth = eidDetailsMessages.dateOfBirthRequired;
  } else if (dateOfBirth >= startOfToday()) {
    errors.dateOfBirth = eidDetailsMessages.dateOfBirthFuture;
  } else if (dateOfBirth > latestDateOfBirth()) {
    errors.dateOfBirth = eidDetailsMessages.dateOfBirthMinAge;
  }

  const expiryDate = parseDateValue(values.expiryDate);
  if (!values.expiryDate || !expiryDate) {
    errors.expiryDate = eidDetailsMessages.expiryDateRequired;
  } else if (expiryDate <= startOfToday()) {
    errors.expiryDate = eidDetailsMessages.expiryDatePast;
  }

  const profession = values.profession.trim();
  if (!profession) {
    errors.profession = eidDetailsMessages.professionRequired;
  } else if (!hasOnlyNameCharacters(profession)) {
    errors.profession = eidDetailsMessages.nameCharacters;
  }

  // Optional per API spec
  // if (!values.countryOfBirth) {
  //   errors.countryOfBirth = eidDetailsMessages.countryOfBirthRequired;
  // }

  // Optional, but only letters and spaces when it is given.
  if (values.aliasName.trim() && !hasOnlyNameCharacters(values.aliasName)) {
    errors.aliasName = eidDetailsMessages.nameCharacters;
  }

  if (!values.gender) {
    errors.gender = eidDetailsMessages.genderRequired;
  }

  const placeOfResidence = values.placeOfResidence.trim();
  if (!placeOfResidence) {
    errors.placeOfResidence = eidDetailsMessages.placeOfResidenceRequired;
  } else if (!hasOnlyNameCharacters(placeOfResidence)) {
    errors.placeOfResidence = eidDetailsMessages.nameCharacters;
  }

  if (values.hasDualNationality !== 'Y' && values.hasDualNationality !== 'N') {
    errors.hasDualNationality = eidDetailsMessages.dualNationalityRequired;
  }

  // The country list is only required while dual nationality is answered "Yes".
  if (values.hasDualNationality === 'Y' && values.dualNationalityCountries.length === 0) {
    errors.dualNationalityCountries = eidDetailsMessages.dualNationalityCountriesRequired;
  }

  return errors;
};