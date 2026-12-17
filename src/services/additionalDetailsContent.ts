/** Copy for the "Additional Details" step (FATCA declaration). */
export const additionalDetailsContent = {
  title: 'Additional Details',
  fields: {
    usPerson: { label: 'Are you a U.S. Person?' },
    tinNumber: { label: 'Please Provide TIN Number' },
    otherTaxResidency: { label: 'Are you a tax resident of any other country?' },
    taxCountry: { label: 'Select Country', placeholder: 'Abu Dhabi' },
    otherCountryTin: { label: 'Do you have other country TIN Number?' },
    otherCountryTinNumber: { label: 'Please Provide TIN Number' },
    reasonForNoTin: { label: 'Please Provide Reason' },
  },
  declaration:
    'I declare that I am a tax resident in the country/jurisdiction(s) listed above, even if the bank has collected and hols addresses in the other country/jurisdiction(s) that are not listed above.',
  actions: { back: 'Back', continue: 'Continue', submitting: 'Saving...' },
  /** Prefixes the error line when the call fails. */
  failures: { capture: 'Saving your additional details failed.' },
  /** Shown while the saved answers are read back. */
  loading: 'Loading your additional details...',
} as const;

/** Yes/No pills, the same shape the gender chips use. */
export const yesNoOptions = [
  { value: 'Y', label: 'Yes' },
  { value: 'N', label: 'No' },
] as const;
