/**
 * Copy for the corporate journey's "Authorized Signatory Information" step,
 * shown after the Company IBAN & Authoriser Check when the applicant answers
 * that they are not an authorised signatory.
 */
export const authorisedSignatoryContent = {
  title: 'Authorized Signatory Information',
  /** Shown while the already-captured details are being read back. */
  loading: 'Loading the authorized signatory details...',
  description:
    "Please enter your company's authorized signatory information, he/she will be receiving the application via email to be completed and approved",
  fields: {
    name: { label: 'Authorised Signatory Name' },
    email: { label: 'Authorized Signatory Email ID' },
    mobileNumber: {
      label: 'Authorized Signatory Mobile Number',
      dialCode: '+971',
      countryName: 'United Arab Emirates',
    },
  },
  actions: { back: 'Back', continue: 'Continue', submitting: 'Saving...' },
  /** Prefix telling the applicant which call failed. */
  failure: 'Saving the authorized signatory failed.',
} as const;