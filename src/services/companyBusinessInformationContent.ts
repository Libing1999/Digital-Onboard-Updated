/**
 * Copy for the corporate journey's "Company Business Information" step, shown
 * after Company Details.
 */
export const companyBusinessInformationContent = {
  /** Shown while the already-captured answers are being read back. */
  loading: 'Loading your company business information...',
  title: 'Company Business Information',
  holding: {
    label: 'Is your company part of a holding company?',
  },
  industrialSector: { label: 'Indicate what is the industrial sector of your company' },
  countries: {
    label: 'Select the countries where your company incorporate and operate',
    placeholder: 'Select Country',
  },
  shareholders: {
    title: "Provide Company's Owner/Shareholder's Information",
    subtitle: 'Company Shareholder Details',
    /** The plus button above the table; not in the design, added to add rows. */
    addLabel: 'Add shareholder',
    removeLabel: 'Remove shareholder',
    columns: {
      serial: 'SL NO.',
      name: 'Name',
      nationality: 'Nationality',
      dateOfBirth: 'Date of Birth',
      percentage: 'Share holding Percentage',
      signatory: 'Is this the signatory to approve application?',
    },
    nationalityPlaceholder: 'Select',
  },
  actions: { back: 'Back', continue: 'Continue', submitting: 'Saving...' },
  /** Prefixes the error line when the call fails. */
  failures: { capture: 'Saving your company business information failed.' },
} as const;

/** The signatory column, and the holding-company question. */
export const yesNoOptions = [
  { value: 'Y', label: 'Yes' },
  { value: 'N', label: 'No' },
] as const;