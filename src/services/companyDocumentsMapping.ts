import type { CompanyDocumentsForm, ReviewCompanyDocumentsData } from '@/types';
import { companyDocumentsDefaults } from '@/types/formDrafts';
import { fileFromDocument } from '@/utils/files';

import { companyDocumentFields } from './companyDocumentsContent';

/**
 * Fills the upload fields from what the service holds, matching each document
 * to its field by `document_type_code`. Every document comes back with its
 * contents, so the fields show what is on file - and, because each file carries
 * the id it was saved with, Upload reuses those ids instead of uploading again.
 * A field with nothing on file stays empty.
 */
export const toCompanyDocumentsForm = (data: ReviewCompanyDocumentsData): CompanyDocumentsForm => {
  const documents = data.documents ?? [];
  const form: CompanyDocumentsForm = { ...companyDocumentsDefaults };

  for (const { field, code } of companyDocumentFields) {
    form[field] = fileFromDocument(
      documents.find((document) => document.document_type_code === code),
    );
  }

  return form;
};