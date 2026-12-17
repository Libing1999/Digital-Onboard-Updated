import type { CompanyDetailsForm, ReviewCompanyDetailsData } from '@/types';
import { companyDetailsDefaults } from '@/types/formDrafts';
import { fileFromDocument } from '@/utils/files';
import { stripNonDigits } from '@/utils/validation';

import { COMPANY_DETAILS_MAX_LENGTHS } from './companyDetailsValidation';

/** The field holds the local part; a stored `0` or `971` prefix is dropped. */
const toLocalTelephone = (value: string | undefined): string =>
  stripNonDigits(value ?? '')
    .replace(/^971/, '')
    .replace(/^0/, '')
    .slice(0, COMPANY_DETAILS_MAX_LENGTHS.telephoneNumber);

/**
 * Fills the Company Details form from what the service holds.
 *
 * The trade license comes back with its contents, so the upload field shows
 * the one on file - and Continue reuses its id instead of uploading it again.
 */
export const toCompanyDetailsForm = (data: ReviewCompanyDetailsData): CompanyDetailsForm => ({
  ...companyDetailsDefaults,
  tradeLicenseDocument: fileFromDocument(data.document),
  companyNameArabic: (data.company_name_arabic ?? '').slice(
    0,
    COMPANY_DETAILS_MAX_LENGTHS.companyNameArabic,
  ),
  companyNameEnglish: (data.company_name_english ?? '').slice(
    0,
    COMPANY_DETAILS_MAX_LENGTHS.companyNameEnglish,
  ),
  tradeLicenseNumber: (data.trade_license_number ?? '').slice(
    0,
    COMPANY_DETAILS_MAX_LENGTHS.tradeLicenseNumber,
  ),
  issueDate: data.trade_license_issue_date ?? '',
  expiryDate: data.trade_license_expiry_date ?? '',
  telephoneNumber: toLocalTelephone(data.company_telephone),
});