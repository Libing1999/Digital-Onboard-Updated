/**
 * Copy for the "Upload Company Documents" step, shown only on the corporate
 * journey (`request_mode_code=ONBOARDING_CORPORATE`), after Company's Business
 * Information.
 */
import type { CompanyDocumentTypeCode, CompanyDocumentsForm } from '@/types';

import { eidDocumentRules } from './eidDetailsContent';

/** Every upload on this step takes the same files as the rest of the journey. */
export const companyDocumentRules = eidDocumentRules;

/** One upload field: what it is called, what it is sent as, and whether it is required. */
export interface CompanyDocumentField {
  /** Key for the list, and the touched/errors entry. */
  field: keyof CompanyDocumentsForm;
  /** What the capture call calls it. */
  code: CompanyDocumentTypeCode;
  label: string;
  /** Smaller print under the field, where the design has it. */
  note?: string;
  /** The last one is optional; every other document must be attached. */
  optional?: boolean;
}

export const companyDocumentFields: readonly CompanyDocumentField[] = [
  {
    field: 'noObjectionLetter',
    code: 'NOC_CERTIFICATE',
    label:
      'Please upload the No Objection letter from authorize signatory for issuing of card to applicant',
    note: "Ensure the letter is signed by the authorized person of company as per MOA/POA/BR with company stamp by mentioning applicant's name and Emirates ID.",
  },
  {
    field: 'proofOfAddress',
    code: 'ADDRESS_PROOF',
    label: "Please upload your company's proof of address (Electricity Bill or Tenancy Contract)",
  },
  {
    field: 'powerOfAttorney',
    code: 'SIGNATORY_AUTHORITY',
    label:
      'Please upload Power of attorney or Board Resolution or Signature Verification Document for authorized signatories',
  },
  {
    field: 'memorandumOfAssociation',
    code: 'MOA',
    label: "Please upload your company's Memorandum/Articles of association",
  },
  {
    field: 'bankStatement',
    code: 'BUSINESS_BANK_STATEMENT',
    label: 'Please upload your company bank statement for last 3 months',
  },
  {
    field: 'certificateOfIncumbency',
    code: 'COI',
    label: 'Please upload Certificate of Incumbency',
  },
  {
    field: 'otherDocument',
    code: 'OTHER_COMPANY_DOCUMENT',
    label: 'Any other document',
    optional: true,
  },
];

export const companyDocumentsContent = {
  title: 'Upload Company Documents',
  description: 'Upload the required company documents to proceed with your onboarding.',
  loading: 'Loading your company documents...',
  upload: {
    heading: 'Upload Documents',
    hint: `Files supported: JPG, JPEG, PNG, PDF. Maximum size: ${companyDocumentRules.maxSizeLabel}`,
    accept: companyDocumentRules.accept,
    buttonLabel: 'Click to upload',
  },
  actions: { back: 'Back', submit: 'Upload', submitting: 'Uploading...' },
  /** Prefix telling the applicant which call failed. */
  failures: {
    upload: 'Uploading your documents failed.',
    capture: 'Saving your company documents failed.',
  },
} as const;