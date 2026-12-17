import type { CompanyFundingErrors, CompanyFundingForm } from '@/types';

import { companyFundingDocumentRules } from './companyFundingContent';

/** A UAE IBAN is `AE` followed by 21 digits, 23 characters in all. */
export const IBAN_LENGTH = 23;
const UAE_IBAN = /^AE\d{21}$/;

export const companyFundingMessages = {
  ibanRequired: 'IBAN Number is required.',
  ibanInvalid: 'Enter a valid UAE IBAN, for example AE230400000111110000123.',
  signatoryRequired: 'Please answer whether you are an authorised signatory.',
  declarationRequired: 'The signed declaration is required.',
  fileType: `Upload a ${companyFundingDocumentRules.extensions.join(', ').toUpperCase()} file.`,
  fileSize: `The file must be ${companyFundingDocumentRules.maxSizeLabel} or smaller.`,
} as const;

/**
 * Strips what an IBAN cannot contain as it is typed or pasted: spaces and
 * punctuation go, letters are upper-cased, and the length is capped.
 */
export const sanitizeIban = (value: string): string =>
  value
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase()
    .slice(0, IBAN_LENGTH);

/** Rejects a chosen file on type or size; null means it is acceptable. */
const validateDeclaration = (file: File | null): string | null => {
  if (!file) {
    return companyFundingMessages.declarationRequired;
  }

  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!(companyFundingDocumentRules.extensions as readonly string[]).includes(extension)) {
    return companyFundingMessages.fileType;
  }

  if (file.size > companyFundingDocumentRules.maxSizeBytes) {
    return companyFundingMessages.fileSize;
  }

  return null;
};

/** True while the declaration is being asked for: only an authorised signatory signs it. */
export const needsDeclaration = (values: CompanyFundingForm): boolean =>
  values.isAuthorisedSignatory === 'Y';

/** One message per invalid field; an empty object means the step is valid. */
export const validateCompanyFunding = (values: CompanyFundingForm): CompanyFundingErrors => {
  const errors: CompanyFundingErrors = {};

  const iban = values.fundingIban.trim();
  if (!iban) {
    errors.fundingIban = companyFundingMessages.ibanRequired;
  } else if (!UAE_IBAN.test(iban)) {
    errors.fundingIban = companyFundingMessages.ibanInvalid;
  }

  if (values.isAuthorisedSignatory !== 'Y' && values.isAuthorisedSignatory !== 'N') {
    errors.isAuthorisedSignatory = companyFundingMessages.signatoryRequired;
  }

  // Answering "No" hides the declaration, so there is nothing to check.
  if (needsDeclaration(values)) {
    const message = validateDeclaration(values.fatcaDocument);

    if (message) {
      errors.fatcaDocument = message;
    }
  }

  return errors;
};