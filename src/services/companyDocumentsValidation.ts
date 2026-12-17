import type { CompanyDocumentsErrors, CompanyDocumentsForm } from '@/types';

import { companyDocumentFields, companyDocumentRules } from './companyDocumentsContent';

export const companyDocumentsMessages = {
  required: 'This document is required.',
  fileType: `Upload a ${companyDocumentRules.extensions.join(', ').toUpperCase()} file.`,
  fileSize: `The file must be ${companyDocumentRules.maxSizeLabel} or smaller.`,
} as const;

/**
 * Rejects a chosen file on type or size; null means it is acceptable. An
 * optional field with nothing attached is acceptable too.
 */
export const validateCompanyDocument = (file: File | null, optional: boolean): string | null => {
  if (!file) {
    return optional ? null : companyDocumentsMessages.required;
  }

  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!(companyDocumentRules.extensions as readonly string[]).includes(extension)) {
    return companyDocumentsMessages.fileType;
  }

  if (file.size > companyDocumentRules.maxSizeBytes) {
    return companyDocumentsMessages.fileSize;
  }

  return null;
};

/** One message per invalid upload; an empty object means the step is valid. */
export const validateCompanyDocuments = (values: CompanyDocumentsForm): CompanyDocumentsErrors => {
  const errors: CompanyDocumentsErrors = {};

  for (const { field, optional } of companyDocumentFields) {
    const message = validateCompanyDocument(values[field], optional === true);

    if (message) {
      errors[field] = message;
    }
  }

  return errors;
};