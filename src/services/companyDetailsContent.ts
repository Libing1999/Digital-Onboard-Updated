/**
 * Copy for the "Company Details" step, shown only on the corporate journey
 * (`request_mode_code=ONBOARDING_CORPORATE`), after EID Details.
 */
import { eidDocumentRules } from './eidDetailsContent';

/** The trade license takes the same files as every other upload in the journey. */
export const companyDocumentRules = eidDocumentRules;

export const companyDetailsContent = {
  /** Shown while the already-captured details are being read back. */
  loading: 'Loading your company details...',
  title: 'Company Details',
  description:
    'Upload the required company documents to proceed with your onboarding and enter your company details',
  upload: {
    heading: 'Upload Company Trade License',
    hint: `Files supported: JPG, JPEG, PNG, PDF. Maximum size: ${companyDocumentRules.maxSizeLabel}`,
    accept: companyDocumentRules.accept,
    buttonLabel: 'Click to upload',
    removeLabel: 'Remove file',
    field: { label: 'Trade License' },
  },
  fields: {
    companyNameArabic: { label: 'Please enter your company name in Arabic' },
    companyNameEnglish: { label: 'Please enter your company name in English' },
    tradeLicenseNumber: { label: 'Please enter your company trade License No' },
    issueDate: { label: 'Trade License Issue Date' },
    expiryDate: { label: 'Trade License Issue Expiry Date' },
    /** Both trade license dates, as the design words the empty field. */
    datePlaceholder: 'Date/Month/Year',
    telephoneNumber: {
      label: 'Please enter your company telephone number',
      dialCode: '+971',
      countryName: 'United Arab Emirates',
    },
  },
  actions: { back: 'Back', continue: 'Continue', submitting: 'Saving...' },
  /** Prefix telling the applicant which call failed. */
  failures: {
    upload: 'Uploading the trade license failed.',
    capture: 'Saving your company details failed.',
  },
} as const;