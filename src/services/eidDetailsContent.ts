/** Copy and rules for the "Let's capture your Emirates ID details" step. */

const MEGABYTE = 1024 * 1024;

/** What the upload fields accept. The hint text below is written from these. */
export const eidDocumentRules = {
  maxSizeBytes: 10 * MEGABYTE,
  maxSizeLabel: '10 MB',
  /** Lower-case extensions, matched against the chosen file name. */
  extensions: ['jpg', 'jpeg', 'png', 'pdf'] as const,
  /** Passed to the file input so the picker filters by default. */
  accept: '.jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf',
} as const;

/** Yes/No pills for the dual nationality question. */
export const yesNoOptions = [
  { value: 'Y', label: 'Yes' },
  { value: 'N', label: 'No' },
] as const;

export const eidDetailsContent = {
  /** Shown while the already-captured details are being read back. */
  loading: 'Loading your Emirates ID details...',
  title: "Let's capture your Emirates ID details",
  upload: {
    heading: 'Upload Emirate ID Documents',
    hint: 'Files supported: JPG, JPEG, PNG, PDF. Maximum size: 10 MB',
    accept: eidDocumentRules.accept,
    buttonLabel: 'Click to upload',
    documents: [
      { id: 'eid-front', label: 'Emirates ID - Front', field: 'frontDocument' },
      { id: 'eid-back', label: 'Emirates ID - Back', field: 'backDocument' },
    ],
  },
  fields: {
    eidNumber: { label: 'Emirates ID Number' },
    expiryDate: { label: 'Emirates ID Expiry Date' },
    fullName: { label: 'Applicant Name in English' },
    arabicName: { label: 'Applicant Name in Arabic' },
    dateOfBirth: { label: 'Date of Birth' },
    countryOfBirth: { label: 'Country of birth', placeholder: 'Select country' },
    profession: { label: 'Profession' },
    aliasName: { label: 'Alias / AKA', note: '(if available)', placeholder: 'Nick name' },
    gender: { label: 'Kindly select your gender' },
    placeOfResidence: { label: 'Place of Residence' },
    dualNationality: { label: 'Do you have Dual Nationality?' },
    dualNationalityCountries: {
      label: 'Select all countries applicable',
      placeholder: 'Morocco, Egypt',
    },
  },
  actions: { back: 'Back', continue: 'Continue', submitting: 'Verifying…' },
  /** Prefix telling the applicant which step failed. */
  failures: {
    dedupe: 'EID verification failed.',
    frontUpload: 'EID front document upload failed.',
    backUpload: 'EID back document upload failed.',
    capture: 'Unable to save Emirates ID details.',
  },
} as const;