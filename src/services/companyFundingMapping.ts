import type { CompanyFundingForm, ReviewCompanyFundingData } from '@/types';
import { companyFundingDefaults } from '@/types/formDrafts';
import { fileFromDocument } from '@/utils/files';

import { IBAN_LENGTH } from './companyFundingValidation';

/** A `Y`/`N` answer as the chips hold it; anything else leaves it unanswered. */
const toYesNo = (flag: string | undefined): string => {
  const value = flag?.trim().toUpperCase();
  return value === 'Y' || value === 'N' ? value : '';
};

/**
 * Fills the form from what the service holds.
 *
 * The declaration comes back with its contents, so the upload field can show
 * the document already on file - and, because the file carries the id it was
 * saved with, Continue reuses that id instead of uploading it again.
 */
export const toCompanyFundingForm = (data: ReviewCompanyFundingData): CompanyFundingForm => ({
  fundingIban: (data.funding_iban ?? '').toUpperCase().slice(0, IBAN_LENGTH),
  isAuthorisedSignatory:
    toYesNo(data.applicant_is_authorised_signatory) ||
    companyFundingDefaults.isAuthorisedSignatory,
  fatcaDocument: fileFromDocument(data.document),
});