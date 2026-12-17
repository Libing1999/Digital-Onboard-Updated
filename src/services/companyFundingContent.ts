/**
 * Copy for the corporate journey's "Company IBAN & Authoriser Check" step,
 * shown after Card Details.
 *
 * The declaration only concerns an authorised signatory, so the form to print
 * and the upload that follows it are hidden until that question is answered Yes.
 */
import { eidDocumentRules } from './eidDetailsContent';

/** The declaration takes the same files as every other upload in the journey. */
export const companyFundingDocumentRules = eidDocumentRules;

export const companyFundingContent = {
  title: 'Card loads must originate exclusively from the corporate account.',
  iban: {
    label: 'Please enter your IBAN Number',
    hint: 'Example AE230400000111110000XXXX',
  },
  signatory: {
    title: 'Are you an Authorised Signatory in the company?',
    description:
      'If you are an existing authorized signatory of the company who have the legal authority to sign and approve the company’s related managerial documents.',
  },
  declaration: {
    title: 'OECD CRS and U.S. FATCA Self-Certification for Entities',
    /**
     * Shown as plain text for now. The service is to provide a download call
     * for the blank form; until it does there is nothing to link to.
     */
    downloadLabel: 'Click here to print the form and complete your declaration',
    uploadLabel: 'Upload signed OECD CRS and U.S. FATCA declaration',
    hint: `Files supported: JPG, JPEG, PNG, PDF. Maximum size: ${companyFundingDocumentRules.maxSizeLabel}`,
    accept: companyFundingDocumentRules.accept,
    buttonLabel: 'Click to upload',
  },
  loading: 'Loading your company funding details...',
  actions: { back: 'Back', continue: 'Continue', submitting: 'Saving...' },
  /** Prefix telling the applicant which call failed. */
  failures: {
    upload: 'Uploading your declaration failed.',
    capture: 'Saving your company funding details failed.',
  },
} as const;

/** The authorised-signatory question. */
export const yesNoOptions = [
  { value: 'Y', label: 'Yes' },
  { value: 'N', label: 'No' },
] as const;