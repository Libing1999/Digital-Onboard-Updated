import type {
  EmploymentStatusCode,
  FinancialDetailsErrors,
  FinancialDetailsForm,
  FinancialDocumentTypeCode,
} from '@/types';
import {
  latestDateOfBirth,
  maxDateOfBirth,
  parseDateValue,
  startOfToday,
} from '@/utils/dates';
import {
  hasOnlyNameCharacters,
  isMaskedValue,
  stripNonDigits,
  stripNonNameCharacters,
} from '@/utils/validation';

import type { EmploymentStatusId } from './financialDetailsContent';

const MEGABYTE = 1024 * 1024;

/** Same ceiling as the Emirates ID step; the copy quotes 10 MB throughout. */
export const MAX_DOCUMENT_SIZE_BYTES = 10 * MEGABYTE;

/** Every document field on this step takes the same kinds of file. */
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'pdf'] as const;

/** An Emirates ID number is 15 digits and always begins 784. */
export const EMIRATES_ID_LENGTH = 15;
const EMIRATES_ID_PREFIX = '784';

export const financialDetailsMessages = {
  statusRequired: 'Please select your employment status.',

  companyNameRequired: 'Company Name is required.',
  ibanRequired: 'IBAN is required.',
  ibanMasked: 'Please re-enter your full IBAN.',
  monthlyIncomeRequired: 'Monthly Salary is required.',
  monthlyIncomePositive: 'Enter an amount greater than zero.',
  proofOfSalaryRequired: 'Proof of salary is required.',

  tradeLicenseRequired: 'Trade License is required.',
  licenseNumberRequired: 'License Number is required.',
  legalBusinessNameRequired: 'Legal Business Name is required.',
  bankStatementRequired: 'Bank Statement is required.',

  sponsorEidRequired: 'Sponsor Emirates ID document is required.',
  sponsorNameRequired: 'Sponsor Name is required.',
  nameCharacters: 'Only letters and spaces are allowed.',
  sponsorDateOfBirthRequired: 'Date of Birth is required.',
  sponsorDateOfBirthFuture: 'Date of Birth must be in the past.',
  sponsorDateOfBirthMinAge: 'The sponsor must be at least 18 years old.',
  sponsorEmiratesIdRequired: 'Emirates ID Number is required.',
  sponsorEmiratesIdLength: `Enter all ${String(EMIRATES_ID_LENGTH)} digits of the Emirates ID number.`,
  sponsorEmiratesIdPrefix: `An Emirates ID number starts with ${EMIRATES_ID_PREFIX}.`,
  sponsorEmiratesIdMasked: "Please re-enter the sponsor's full Emirates ID number.",
  sponsorCountryOfBirthRequired: 'Country of birth is required.',

  fileSize: 'The file must be 10 MB or smaller.',
} as const;

/** A field that carries a document, and the code it is uploaded under. */
export interface FinancialDocumentRule {
  field: keyof FinancialDetailsForm;
  code: FinancialDocumentTypeCode;
  extensions: readonly string[];
  requiredMessage: string;
}

const documentRules: Readonly<Record<EmploymentStatusCode, readonly FinancialDocumentRule[]>> = {
  SALARIED: [
    {
      field: 'proofOfSalary',
      code: 'SALARY_CERTIFICATE',
      extensions: ALLOWED_EXTENSIONS,
      requiredMessage: financialDetailsMessages.proofOfSalaryRequired,
    },
  ],
  SELF_EMPLOYED: [
    {
      field: 'tradeLicense',
      code: 'TRADE_LICENSE',
      extensions: ALLOWED_EXTENSIONS,
      requiredMessage: financialDetailsMessages.tradeLicenseRequired,
    },
    {
      field: 'bankStatement',
      code: 'BUSINESS_BANK_STATEMENT',
      extensions: ALLOWED_EXTENSIONS,
      requiredMessage: financialDetailsMessages.bankStatementRequired,
    },
  ],
  PENSIONER_DEPENDANT: [
    {
      field: 'sponsorEid',
      code: 'SPONSOR_EID',
      extensions: ALLOWED_EXTENSIONS,
      requiredMessage: financialDetailsMessages.sponsorEidRequired,
    },
  ],
};

/** The documents the chosen status has to supply, in upload order. */
export const documentsForStatus = (
  status: EmploymentStatusCode,
): readonly FinancialDocumentRule[] => documentRules[status];

/** The dropdown ids map onto the `employment_status` the API expects. */
const statusCodes: Readonly<Record<EmploymentStatusId, EmploymentStatusCode>> = {
  salaried: 'SALARIED',
  'self-employed': 'SELF_EMPLOYED',
  'pensioner-dependent': 'PENSIONER_DEPENDANT',
};

export const toEmploymentStatusCode = (status: EmploymentStatusId): EmploymentStatusCode =>
  statusCodes[status];

/**
 * Latest date of birth the sponsor picker offers: the same 18th-birthday
 * cut-off the Emirates ID step uses, from `utils/dates`.
 */
export const maxSponsorDateOfBirth = (): string => maxDateOfBirth();

/** Strips characters a field cannot contain, as the value is typed or pasted. */
export const sanitizeFinancialDetailsValue = <TField extends keyof FinancialDetailsForm>(
  field: TField,
  value: FinancialDetailsForm[TField],
): FinancialDetailsForm[TField] => {
  if (typeof value !== 'string') {
    return value;
  }

  // Editing part of a masked value starts the field over: what is left of it
  // could not be merged into a real IBAN or Emirates ID number.
  if ((field === 'iban' || field === 'sponsorEmiratesIdNumber') && isMaskedValue(value)) {
    return '' as FinancialDetailsForm[TField];
  }

  // Number-only fields: anything that is not a digit never reaches the state.
  if (field === 'monthlyIncome') {
    return stripNonDigits(value) as FinancialDetailsForm[TField];
  }

  if (field === 'sponsorEmiratesIdNumber') {
    return stripNonDigits(value).slice(0, EMIRATES_ID_LENGTH) as FinancialDetailsForm[TField];
  }

  if (field === 'sponsorName') {
    return stripNonNameCharacters(value) as FinancialDetailsForm[TField];
  }

  // An IBAN is quoted with spaces but sent without them.
  if (field === 'iban') {
    return value.replace(/\s/g, '').toUpperCase() as FinancialDetailsForm[TField];
  }

  return value;
};

/**
 * Whether what has been typed so far can still become a `784...` number: the
 * shorter of the two has to be a prefix of the other, so `7` and `78` pass
 * while `1` or `785` do not.
 */
const matchesEmiratesIdPrefix = (digits: string): boolean =>
  EMIRATES_ID_PREFIX.startsWith(digits.slice(0, EMIRATES_ID_PREFIX.length));

/**
 * Errors worth showing before the field is left, because the applicant can act
 * on them mid-entry. A wrong Emirates ID prefix is the one such case: every
 * other message would only nag while a valid value is still being typed.
 */
export const isImmediateError = (
  field: keyof FinancialDetailsForm,
  message: string,
): boolean =>
  field === 'sponsorEmiratesIdNumber' &&
  message === financialDetailsMessages.sponsorEmiratesIdPrefix;

/** Rejects a chosen file on type or size; null means it is acceptable. */
const validateDocument = (rule: FinancialDocumentRule, file: File | null): string | null => {
  if (!file) {
    return rule.requiredMessage;
  }

  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!rule.extensions.includes(extension)) {
    return `Upload a ${rule.extensions.join(', ').toUpperCase()} file.`;
  }

  if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
    return financialDetailsMessages.fileSize;
  }

  return null;
};

/**
 * One message per invalid field. Only the group matching the chosen status is
 * checked, so values left behind by another status never block Continue.
 */
export const validateFinancialDetails = (
  values: FinancialDetailsForm,
  status: EmploymentStatusCode | null,
): FinancialDetailsErrors => {
  const errors: FinancialDetailsErrors = {};

  if (!status) {
    errors.selectedStatus = financialDetailsMessages.statusRequired;
    return errors;
  }

  for (const rule of documentsForStatus(status)) {
    const file = values[rule.field];
    const message = validateDocument(rule, file instanceof File ? file : null);
    if (message) {
      errors[rule.field] = message;
    }
  }

  if (status === 'SALARIED') {
    if (!values.companyName.trim()) {
      errors.companyName = financialDetailsMessages.companyNameRequired;
    }

    if (!values.iban.trim()) {
      errors.iban = financialDetailsMessages.ibanRequired;
    } else if (isMaskedValue(values.iban)) {
      // Shown from the read-back; the real IBAN has to be typed to continue.
      errors.iban = financialDetailsMessages.ibanMasked;
    }

    // Non-digits never survive sanitising, so only presence and sign are left.
    if (!values.monthlyIncome.trim()) {
      errors.monthlyIncome = financialDetailsMessages.monthlyIncomeRequired;
    } else if (Number(values.monthlyIncome) <= 0) {
      errors.monthlyIncome = financialDetailsMessages.monthlyIncomePositive;
    }
  }

  if (status === 'SELF_EMPLOYED') {
    if (!values.licenseNumber.trim()) {
      errors.licenseNumber = financialDetailsMessages.licenseNumberRequired;
    }

    if (!values.legalBusinessName.trim()) {
      errors.legalBusinessName = financialDetailsMessages.legalBusinessNameRequired;
    }
  }

  if (status === 'PENSIONER_DEPENDANT') {
    const sponsorName = values.sponsorName.trim();
    if (!sponsorName) {
      errors.sponsorName = financialDetailsMessages.sponsorNameRequired;
    } else if (!hasOnlyNameCharacters(sponsorName)) {
      errors.sponsorName = financialDetailsMessages.nameCharacters;
    }

    const dateOfBirth = parseDateValue(values.sponsorDateOfBirth);
    if (!values.sponsorDateOfBirth || !dateOfBirth) {
      errors.sponsorDateOfBirth = financialDetailsMessages.sponsorDateOfBirthRequired;
    } else if (dateOfBirth >= startOfToday()) {
      errors.sponsorDateOfBirth = financialDetailsMessages.sponsorDateOfBirthFuture;
    } else if (dateOfBirth > latestDateOfBirth()) {
      errors.sponsorDateOfBirth = financialDetailsMessages.sponsorDateOfBirthMinAge;
    }

    const emiratesId = stripNonDigits(values.sponsorEmiratesIdNumber);
    if (isMaskedValue(values.sponsorEmiratesIdNumber)) {
      // Shown from the read-back; the real number has to be typed to continue.
      errors.sponsorEmiratesIdNumber = financialDetailsMessages.sponsorEmiratesIdMasked;
    } else if (!emiratesId) {
      errors.sponsorEmiratesIdNumber = financialDetailsMessages.sponsorEmiratesIdRequired;
    } else if (!matchesEmiratesIdPrefix(emiratesId)) {
      // Before the length check, so a wrong first digit is called out at once
      // rather than hiding behind "enter 15 digits" until the field is full.
      errors.sponsorEmiratesIdNumber = financialDetailsMessages.sponsorEmiratesIdPrefix;
    } else if (emiratesId.length !== EMIRATES_ID_LENGTH) {
      errors.sponsorEmiratesIdNumber = financialDetailsMessages.sponsorEmiratesIdLength;
    }

    if (!values.sponsorCountryOfBirth) {
      errors.sponsorCountryOfBirth = financialDetailsMessages.sponsorCountryOfBirthRequired;
    }
  }

  return errors;
};