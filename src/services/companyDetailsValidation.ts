import type { CompanyDetailsErrors, CompanyDetailsForm } from '@/types';
import { parseDateValue, startOfToday, toDateInputValue } from '@/utils/dates';
import { stripNonDigits } from '@/utils/validation';

import { validateDocument } from './eidDetailsValidation';

const ARABIC_LETTERS = /^[\p{Script=Arabic}\p{N}\p{M} '.\-&()/]+$/u;

export const COMPANY_DETAILS_MAX_LENGTHS = {
  companyNameArabic: 200,
  companyNameEnglish: 200,
  tradeLicenseNumber: 50,
  /** Local part only; the +971 prefix sits beside the field. */
  telephoneNumber: 12,
} as const;

/** A UAE number without its country code: a landline is 8 digits, a mobile 9. */
const TELEPHONE_MIN_DIGITS = 7;

export const companyDetailsMessages = {
  tradeLicenseRequired: 'Trade License is required.',
  companyNameArabicScript: 'Enter the company name in Arabic.',
  companyNameEnglishRequired: 'Company name in English is required.',
  tradeLicenseNumberRequired: 'Trade License number is required.',
  issueDateRequired: 'Trade License Issue Date is required.',
  issueDateFuture: 'The issue date cannot be in the future.',
  expiryDateRequired: 'Trade License Expiry Date is required.',
  expiryDatePast: 'The expiry date must be in the future.',
  expiryBeforeIssue: 'The expiry date must come after the issue date.',
  telephoneRequired: 'Company telephone number is required.',
  telephoneInvalid: 'Enter a valid telephone number, for example 4 123 4567.',
} as const;

/** Latest issue date the picker offers: today. */
export const maxIssueDate = (): string => toDateInputValue(startOfToday());

/** Earliest expiry the picker offers: tomorrow. */
export const minExpiryDate = (): string => {
  const tomorrow = startOfToday();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return toDateInputValue(tomorrow);
};

/** Strips characters a field cannot contain, as the value is typed or pasted. */
export const sanitizeCompanyDetailsValue = <TField extends keyof CompanyDetailsForm>(
  field: TField,
  value: CompanyDetailsForm[TField],
): CompanyDetailsForm[TField] => {
  if (typeof value !== 'string') {
    return value;
  }

  if (field === 'telephoneNumber') {
    return stripNonDigits(value).slice(
      0,
      COMPANY_DETAILS_MAX_LENGTHS.telephoneNumber,
    ) as CompanyDetailsForm[TField];
  }

  return value;
};

/** Returns one message per invalid field; an empty object means it is valid. */
export const validateCompanyDetails = (values: CompanyDetailsForm): CompanyDetailsErrors => {
  const errors: CompanyDetailsErrors = {};

  const documentError = validateDocument(
    values.tradeLicenseDocument,
    companyDetailsMessages.tradeLicenseRequired,
  );
  if (documentError) {
    errors.tradeLicenseDocument = documentError;
  }

  // Optional: only checked once something has been entered.
  const arabicName = values.companyNameArabic.trim();
  if (arabicName && !ARABIC_LETTERS.test(arabicName)) {
    errors.companyNameArabic = companyDetailsMessages.companyNameArabicScript;
  }

  if (!values.companyNameEnglish.trim()) {
    errors.companyNameEnglish = companyDetailsMessages.companyNameEnglishRequired;
  }

  if (!values.tradeLicenseNumber.trim()) {
    errors.tradeLicenseNumber = companyDetailsMessages.tradeLicenseNumberRequired;
  }

  const issueDate = parseDateValue(values.issueDate);
  if (!values.issueDate || !issueDate) {
    errors.issueDate = companyDetailsMessages.issueDateRequired;
  } else if (issueDate > startOfToday()) {
    errors.issueDate = companyDetailsMessages.issueDateFuture;
  }

  const expiryDate = parseDateValue(values.expiryDate);
  if (!values.expiryDate || !expiryDate) {
    errors.expiryDate = companyDetailsMessages.expiryDateRequired;
  } else if (expiryDate <= startOfToday()) {
    errors.expiryDate = companyDetailsMessages.expiryDatePast;
  } else if (issueDate && expiryDate <= issueDate) {
    errors.expiryDate = companyDetailsMessages.expiryBeforeIssue;
  }

  const telephone = stripNonDigits(values.telephoneNumber);
  if (!telephone) {
    errors.telephoneNumber = companyDetailsMessages.telephoneRequired;
  } else if (telephone.length < TELEPHONE_MIN_DIGITS) {
    errors.telephoneNumber = companyDetailsMessages.telephoneInvalid;
  }

  return errors;
};