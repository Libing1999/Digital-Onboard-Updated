import type {
  EmploymentStatusCode,
  FinancialDetailsForm,
  FinancialDocumentTypeCode,
  ReviewFinancialDetailsData,
  VerificationDocument,
} from '@/types';
import { financialDetailsDefaults } from '@/types/formDrafts';
import { fileFromDocument } from '@/utils/files';
import { isMaskedValue } from '@/utils/validation';

import type { EmploymentStatusId } from './financialDetailsContent';
import { EMIRATES_ID_LENGTH } from './financialDetailsValidation';

/** The `employment_status` the API sends, as the dropdown id it selects. */
const statusIds: Readonly<Partial<Record<string, EmploymentStatusId>>> = {
  SALARIED: 'salaried',
  SELF_EMPLOYED: 'self-employed',
  PENSIONER_DEPENDANT: 'pensioner-dependent',
} satisfies Record<EmploymentStatusCode, EmploymentStatusId>;

const toStatusId = (code: string | undefined): EmploymentStatusId | '' =>
  (code ? statusIds[code.trim().toUpperCase()] : undefined) ?? '';

/**
 * The income comes back as a decimal (`18500.0000`), but the field only holds
 * whole dirhams - anything else would be stripped as it is typed.
 */
const toMonthlyIncome = (value: number | undefined): string =>
  typeof value === 'number' && Number.isFinite(value) && value > 0
    ? String(Math.round(value))
    : '';

/**
 * A complete, unmasked number is used as it is. Otherwise the masked one is
 * shown, so the applicant recognises it and re-enters it before Continue.
 */
const toSponsorEmiratesId = (full: string | undefined, masked: string | undefined): string => {
  if (full && /^\d+$/.test(full) && full.length === EMIRATES_ID_LENGTH) {
    return full;
  }
  return masked ?? (full && isMaskedValue(full) ? full : '');
};

/** The document of one upload field, rebuilt from the base64 sent back. */
const documentFor = (
  documents: VerificationDocument[] | undefined,
  code: FinancialDocumentTypeCode,
): File | null => {
  return fileFromDocument(documents?.find((document) => document.document_type_code === code));
};

/**
 * Fills the form from what the service holds. Only the block matching
 * `employment_status` is present; the fields of the other statuses stay empty.
 *
 * `iban_masked` (`AE23************1000123`) and a masked sponsor Emirates ID
 * are shown as they are, so the applicant recognises them; validation asks for
 * the full value before Continue, so masked text is never posted. The read-back
 * returns each document's contents as base64, so the uploads are rebuilt and
 * shown as attached, whichever status they belong to.
 */
export const toFinancialDetailsForm = (data: ReviewFinancialDetailsData): FinancialDetailsForm => {
  const salaried = data.salaried_details;
  const selfEmployed = data.self_employed_details;
  const sponsor = data.sponsor_details;

  return {
    ...financialDetailsDefaults,
    selectedStatus: toStatusId(data.employment_status),

    companyName: salaried?.company_name ?? '',
    iban: salaried?.iban_masked ?? '',
    monthlyIncome: toMonthlyIncome(salaried?.monthly_income),
    proofOfSalary: documentFor(data.documents, 'SALARY_CERTIFICATE'),

    licenseNumber: selfEmployed?.license_number ?? '',
    legalBusinessName: selfEmployed?.legal_business_name ?? '',
    tradeLicense: documentFor(data.documents, 'TRADE_LICENSE'),
    bankStatement: documentFor(data.documents, 'BUSINESS_BANK_STATEMENT'),

    sponsorEid: documentFor(data.documents, 'SPONSOR_EID'),
    sponsorName: sponsor?.sponsor_name ?? '',
    sponsorDateOfBirth: sponsor?.sponsor_date_of_birth ?? '',
    sponsorEmiratesIdNumber: toSponsorEmiratesId(
      sponsor?.sponsor_emirates_id_number,
      sponsor?.sponsor_emirates_id_number_masked,
    ),
    sponsorCountryOfBirth: sponsor?.sponsor_country_of_birth ?? '',
  };
};