/** Copy for the "Card Details" step. */
export const cardDetailsContent = {
  title: 'Card Details',
  embossedName: {
    label: 'Embossed Name',
    placeholder: 'What name would you like to be printed on the card?',
    hint: 'Name should be in English not exceeding 21 characters including spaces',
    maxLength: 21,
  },
  /**
   * Corporate journey only: the company name printed alongside the applicant's,
   * which is why that journey also shows a heading above each of them.
   */
  companyEmbossedName: {
    label: 'What Company name would you like to be printed on the card?',
    hint: 'Name should be in English not exceeding 21 characters including spaces',
    maxLength: 21,
  },
  /**
   * Individual journey: one name on the card, under its own heading, with the
   * question as the field's label and no address heading.
   */
  individualEmbossedName: {
    heading: 'Embossed Name',
    label: 'What name would you like to be printed on the card?',
  },
  sections: {
    applicant: 'Applicant Embossing Name',
    company: 'Company Embossing Name',
  },
  communication: {
    label: 'Communication Preferences',
    description: 'Please specify your preferred language for communication',
  },
  address: {
    title: 'Address Information',
    residential: { label: 'What is your current residential address in UAE?' },
    line1: { placeholder: 'Address line 1', hint: '(Enter your address including Flat number/Villa, Building name)' },
    line2: { placeholder: 'Address line 2', hint: '(Enter your area or street name)' },
    line3: { placeholder: 'Address line 3 (optional)', hint: '(Enter your nearest landmark)' },
    line4: { placeholder: 'Address line 4 (optional)', hint: '(Others)' },
    city: { placeholder: 'City' },
    emirate: { placeholder: 'Emirate' },
  },
  actions: { back: 'Back', continue: 'Continue', submitting: 'Saving...' },
  /** Prefixes the error line when the call fails. */
  failures: { capture: 'Saving your card details failed.' },
  /** Shown while the saved details are read back. */
  loading: 'Loading your card details...',
} as const;

/** Languages offered for correspondence. */
export const languageOptions = [
  { value: 'EN', label: 'English' },
  { value: 'AR', label: 'Arabic' },
] as const;