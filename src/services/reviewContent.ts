/**
 * Copy for the "Review and Confirm" screen.
 *
 * The rows themselves come from `GET /applications/review` and are assembled
 * in `reviewMapping`; only the wording lives here.
 */
export interface ReviewRow {
  label: string;
  /** Explicitly undefined while a row is being built; dropped before render. */
  value?: string | undefined;
}

/**
 * A section shown as a table rather than as label/value pairs - the corporate
 * journey's shareholder list. `rows` holds one array of cells per table row,
 * in the order of `columns`.
 */
export interface ReviewTable {
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}

export interface ReviewGroup {
  title: string;
  rows: readonly ReviewRow[];
  /** Rendered instead of `rows` when the section is a table. */
  table?: ReviewTable;
  /** Screen this section was captured on; absent when it cannot be changed. */
  editPath?: string;
  /** True for a read-only section, whose values are shown greyed out. */
  readOnly?: boolean;
}

export const reviewContent = {
  title: 'Review and Confirm',
  actions: { back: 'Back', submit: 'Confirm' },
  /** Accessible name of a section's edit icon, e.g. "Edit Financial Information". */
  editLabel: 'Edit',
  /** One per section of the read-back, in the order they are shown. */
  groupTitles: {
    basicDetails: 'Basic Details',
    product: 'Selected Product Details',
    applicant: 'Applicant Information',
    /** Bar 1: employment status only. */
    financial: 'Financial Information',
    /** Bar 2: the detail fields (company, IBAN, income, etc.). */
    financialDetails: 'Financial Information',
    fatca: 'FATCA & CRS Declaration:',
    card: 'Name On Card & Address Details',
    /* --- Corporate journey only --- */
    companyBasic: 'Company Basic Information',
    companyAdditional: 'Additional Company Information',
    shareholders: 'Company Shareholder Details',
    bankSignatory: 'IBAN and Signatory Details',
    corporateCard: 'Name on Card and Address Information',
  },
  /** Shown above the buttons on every journey, one paragraph each. */
  notes: [
    'Note: In case any amendment in the details, Please go back to relevant page by clicking left arrow above “Ready to apply”?',
    'By continuing, you confirm that all the information provided is accurate and correct.',
  ],
  /** The corporate shareholder table, which opens showing a couple of rows. */
  table: { showMore: 'Show more', showLess: 'Show less' },
  loading: 'Loading your application details...',
  /** Shown when the call succeeds but the service returned nothing to show. */
  empty: 'There is nothing to review yet.',
  failure: 'We could not load your application details.',
  /** Authoriser journey: the confirm call failed without a message of its own. */
  confirmFailure: 'We could not confirm your application. Please try again.',
  retry: 'Try again',
} as const;