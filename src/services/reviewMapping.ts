import { paths } from '@/routes/paths';
import type {
  AuthorizerReviewResponse,
  CorporateReviewResponse,
  CorporateReviewShareholder,
  ReviewAdditionalDetailsData,
  ReviewCardDetailsData,
  ReviewFinancialDetailsData,
  ReviewPersonalInformationData,
  ReviewSection,
  VerificationSnapshot,
} from '@/types';

import {
  employmentStatusOptions,
  type EmploymentStatusId,
} from './financialDetailsContent';
import { toEmploymentStatusCode } from './financialDetailsValidation';
import { useLookupStore } from '@/store/lookupStore';
import { formatDisplayDate } from '@/utils/dates';

import { companyBusinessInformationContent } from './companyBusinessInformationContent';
import { genderOptions } from './referenceData';

/** Read when the groups are built; the review screen loads the list first. */
const nationalities = () => useLookupStore.getState().nationalities;
import type { ReviewGroup, ReviewRow } from './reviewContent';
import { reviewContent } from './reviewContent';

/** Section titles, in the order the journey collected them. */
const { groupTitles } = reviewContent;

/** A flag read back as a word: a boolean, or the `Y`/`N` the older calls send. */
const yesNo = (flag: boolean | string | undefined): string | undefined => {
  if (typeof flag === 'boolean') {
    return flag ? 'Yes' : 'No';
  }
  if (flag === 'Y') {
    return 'Yes';
  }
  if (flag === 'N') {
    return 'No';
  }
  return flag;
};

/**
 * Turns a code into its label, falling back to the code the API sent. Matched
 * without case, because the service is not consistent about it - `country_of_birth`
 * comes back lower case where `nationality` is upper.
 */
const labelFor = (
  options: readonly { value: string; label: string }[],
  code: string | undefined,
): string | undefined => {
  if (!code) {
    return undefined;
  }
  const wanted = code.trim().toUpperCase();
  return options.find((option) => option.value.toUpperCase() === wanted)?.label ?? code;
};

/**
 * The API answers with the values the capture calls sent, so both are looked up
 * by what actually comes back rather than by the pickers' own ids.
 */
const employmentStatusLabels: Readonly<Record<string, string>> = Object.fromEntries(
  employmentStatusOptions.map((option) => [
    toEmploymentStatusCode(option.value as EmploymentStatusId),
    option.label,
  ]),
);

const communicationLanguageLabels: Readonly<Record<string, string>> = {
  EN: 'English',
  AR: 'Arabic',
  // The spelled-out forms are mapped too, in case older applications were
  // stored that way before the short code was settled on.
  ENGLISH: 'English',
  ARABIC: 'Arabic',
};

/** The language code read back as a word, falling back to the code itself. */
const languageLabel = (code: string | undefined): string | undefined =>
  code ? (communicationLanguageLabels[code.trim().toUpperCase()] ?? code) : undefined;

/** Joins the parts of a name, ignoring the ones the API left out. */
const fullName = (...parts: (string | undefined)[]): string | undefined => {
  const joined = parts.filter((part) => part && part.trim().length > 0).join(' ');
  return joined.length > 0 ? joined : undefined;
};

/**
 * Drops the rows the service had no value for, so a section shows what was
 * actually captured rather than a column of blanks.
 */
const present = (rows: readonly ReviewRow[]): readonly ReviewRow[] =>
  rows.filter((row) => row.value !== undefined && row.value !== '');

/**
 * A section is only rendered when at least one of its rows survived. `editPath`
 * is the screen its values were captured on; a section without one is read-only
 * and shown greyed out.
 */
const group = (
  title: string,
  rows: readonly ReviewRow[],
  options: { editPath?: string } = {},
): ReviewGroup | null => {
  const kept = present(rows);

  if (kept.length === 0) {
    return null;
  }

  return options.editPath === undefined
    ? { title, rows: kept, readOnly: true }
    : { title, rows: kept, editPath: options.editPath };
};

const personalGroups = (data: ReviewPersonalInformationData): (ReviewGroup | null)[] => {
  const person = data.personal_information ?? {};

  return [
    group(groupTitles.basicDetails, [
      { label: 'Title', value: person.title },
      { label: 'Full Name', value: fullName(person.first_name, person.last_name) },
      { label: 'Mobile Number', value: data.mobile_number_masked },
      { label: 'Email', value: data.email_masked },
      { label: 'Gender', value: labelFor(genderOptions, person.gender) },
      { label: 'Place of Birth', value: person.place_of_birth },
      { label: 'Nationality', value: labelFor(nationalities(), person.nationality) },
      { label: 'Dual Nationality', value: yesNo(person.dual_nationality_flag) },
      {
        label: 'Dual Nationality Countries',
        value: person.dual_nationality_countries?.join(', '),
      },
      { label: 'Place of Residence', value: data.place_of_residence },
    ]),
    group(groupTitles.product, [
      { label: 'Card Name', value: data.product_code },
      { label: 'Application Reference Number', value: data.application_reference_number },
      { label: 'Application Status', value: data.application_status },
    ]),
  ];
};

const verificationGroups = (data: VerificationSnapshot): (ReviewGroup | null)[] => [
  group(
    groupTitles.applicant,
    [
    { label: 'First Name', value: data.first_name },
    { label: 'Last Name', value: data.last_name },
    { label: 'Emirates ID Number', value: data.emirates_id_number_masked },
    { label: 'Full Name in Arabic', value: data.applicant_name_arabic },
    { label: 'Date of Birth', value: data.date_of_birth },
    { label: 'Emirates ID Expiry Date', value: data.expiry_date },
    { label: 'Occupation', value: data.occupation },
    { label: 'Country of Birth', value: labelFor(nationalities(), data.country_of_birth) },
      { label: 'Documents Verified', value: yesNo(data.identity_documents_verified) },
    ],
    { editPath: paths.eidDetails },
  ),
];

/** The employment status decides which detail block the service sent back. */
const financialGroups = (data: ReviewFinancialDetailsData): (ReviewGroup | null)[] => {
  const status = data.employment_status;

  /** Bar 1: employment status only, carries the edit icon. */
  const statusRows: ReviewRow[] = [
    {
      label: 'Employment Status',
      value: status ? (employmentStatusLabels[status] ?? status) : undefined,
    },
  ];

  /** Without a status every block the service sent is shown. */
  const matches = (code: string): boolean => !status || status === code;

  /** Bar 2: the detail fields that follow from the chosen status. */
  const detailRows: ReviewRow[] = [];

  if (matches('SALARIED') && data.salaried_details) {
    const { company_name, iban_masked, monthly_income } = data.salaried_details;
    detailRows.push(
      { label: 'Company Name', value: company_name },
      { label: 'IBAN Number', value: iban_masked },
      {
        label: 'Monthly Income',
        // A whole-dirham figure reads better than the API's trailing zeros.
        value: monthly_income === undefined ? undefined : String(Math.round(monthly_income)),
      },
    );
  }

  if (matches('SELF_EMPLOYED') && data.self_employed_details) {
    const { license_number, legal_business_name } = data.self_employed_details;
    detailRows.push(
      { label: 'Trade License No.', value: license_number },
      { label: 'Legal Business Name', value: legal_business_name },
    );
  }

  if (matches('PENSIONER_DEPENDANT') && data.sponsor_details) {
    const sponsor = data.sponsor_details;
    detailRows.push(
      { label: "Sponsor's Name", value: sponsor.sponsor_name },
      { label: "Sponsor's DOB", value: sponsor.sponsor_date_of_birth },
      {
        label: "Sponsor's EID Number",
        value: sponsor.sponsor_emirates_id_number_masked ?? sponsor.sponsor_emirates_id_number,
      },
      {
        label: "Sponsor's Country of Birth",
        value: labelFor(nationalities(), sponsor.sponsor_country_of_birth),
      },
    );
  }

  return [
    // Employment Status gets its own bar with the edit icon.
    group(groupTitles.financial, statusRows, { editPath: paths.financialDetails }),
    // The detail fields sit in a second bar directly below (no duplicate edit icon).
    group(groupTitles.financialDetails, detailRows),
  ];
};

const additionalGroups = (data: ReviewAdditionalDetailsData): (ReviewGroup | null)[] => [
  group(
    groupTitles.fatca,
    [
    { label: 'Are you a U.S Person', value: yesNo(data.us_person_flag) },
    { label: 'USA TIN Number', value: data.us_tin_number },
    {
      label: 'Are you a tax resident of any other country?',
      value: yesNo(data.tax_residency_country_flag),
    },
    { label: 'Country Name', value: data.tax_residency_country_name },
    {
      label: 'Do you have other country TIN Number',
      value: yesNo(data.other_country_tin_number_flag),
    },
    { label: 'Other Country TIN Number', value: data.other_country_tin_number },
      { label: 'Reason for no TIN', value: data.reason_for_no_tin },
    ],
    { editPath: paths.additionalDetails },
  ),
];

const cardGroups = (data: ReviewCardDetailsData): (ReviewGroup | null)[] => [
  group(
    groupTitles.card,
    [
    { label: 'Embossed Name', value: data.embossed_name },
    { label: 'Company Embossing Name', value: data.company_embossed_name },
    { label: 'Communication Preference', value: languageLabel(data.communication_language) },
    { label: 'Address 1', value: data.address_line_1 },
    { label: 'Address 2', value: data.address_line_2 },
    { label: 'Address 3', value: data.address_line_3 },
    { label: 'Address 4', value: data.address_line_4 },
    { label: 'City', value: data.city },
    { label: 'Emirate', value: data.emirate },
    ],
    { editPath: paths.cardDetails },
  ),
];

/* --- Corporate journey ---------------------------------------------------
 *
 * The corporate review has a call and a shape of its own: one flat object
 * rather than a list of per-screen sections. The sections are assembled in the
 * order of the design, not the order the service happens to send them in.
 */

/** The service numbers the rows it sends; they are shown in that order. */
const byDisplayOrder = <T extends { display_order?: number }>(items: readonly T[]): T[] =>
  [...items].sort((first, second) => (first.display_order ?? 0) - (second.display_order ?? 0));

/** `60.00` reads as `60`; anything unparseable is shown as it came. */
const percentage = (value: number | string | undefined): string => {
  if (value === undefined) {
    return '';
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? String(parsed) : String(value);
};

/** The shareholder columns, worded as they are on the screen they came from. */
const shareholderColumns = companyBusinessInformationContent.shareholders.columns;

const corporateShareholderGroup = (
  shareholders: readonly CorporateReviewShareholder[] | undefined,
  editPath: string | undefined,
): ReviewGroup | null => {
  // The signatory answer has a row of its own further down, so the table shows
  // the five columns of the design and leaves that column out.
  const rows = byDisplayOrder(shareholders ?? [])
    .map((shareholder, index) => [
      String(index + 1),
      shareholder.name ?? '',
      shareholder.nationality_name ?? labelFor(nationalities(), shareholder.nationality_code) ?? '',
      formatDisplayDate(shareholder.date_of_birth) ?? '',
      percentage(shareholder.shareholding_percentage),
    ])
    // A row the service sent empty says nothing; only the serial would show.
    .filter((cells) => cells.slice(1).some((cell) => cell.trim().length > 0));

  if (rows.length === 0) {
    return null;
  }

  return {
    title: groupTitles.shareholders,
    rows: [],
    table: {
      columns: [
        shareholderColumns.serial,
        shareholderColumns.name,
        shareholderColumns.nationality,
        shareholderColumns.dateOfBirth,
        shareholderColumns.percentage,
      ],
      rows,
    },
    ...(editPath === undefined ? {} : { editPath }),
  };
};

/**
 * Where each section's edit icon leads. A section left out here has no icon
 * and is shown greyed out, as one that cannot be changed.
 */
interface CorporateEditPaths {
  applicant?: string;
  companyBasic?: string;
  companyAdditional?: string;
  bankSignatory?: string;
  card?: string;
}

/** The applicant captured every section, so each one can be edited. */
const applicantEditPaths: CorporateEditPaths = {
  applicant: paths.eidDetails,
  companyBasic: paths.companyDetails,
  companyAdditional: paths.companyBusinessInformation,
  // Both answers are captured on the Company IBAN & Authoriser Check screen.
  bankSignatory: paths.companyFunding,
  card: paths.cardDetails,
};

/**
 * The authoriser can change their own Emirates ID details, the company
 * screens and the IBAN on their own FATCA screen. Card Details is not in
 * their journey, so the card and address stay read-only.
 */
const authorizerEditPaths: CorporateEditPaths = {
  applicant: paths.eidDetails,
  companyBasic: paths.companyDetails,
  companyAdditional: paths.companyBusinessInformation,
  bankSignatory: paths.authorizerFatca,
};

/** `group`'s options, with no edit path when the section cannot be changed. */
const editable = (editPath: string | undefined): { editPath?: string } =>
  editPath === undefined ? {} : { editPath };

/**
 * Turns the corporate read-back into the sections that screen renders. A row
 * the service left out is dropped rather than shown blank, and a section whose
 * rows all dropped is left out altogether.
 */
export const buildCorporateReviewGroups = (
  data: CorporateReviewResponse,
  editPaths: CorporateEditPaths = applicantEditPaths,
): ReviewGroup[] => {
  const basic = data.basic_details ?? {};
  const applicant = data.applicant ?? {};
  const company = data.company ?? {};
  const card = data.card_and_address ?? {};

  const countries = (data.operating_countries ?? [])
    .map((country) => country.country_name ?? labelFor(nationalities(), country.country_code) ?? '')
    .filter((name) => name.length > 0)
    .join(', ');

  const groups: (ReviewGroup | null)[] = [
    // Basic and product details are read-only: they are shown greyed out and
    // carry no edit icon.
    group(groupTitles.basicDetails, [
      { label: 'Title', value: basic.title },
      { label: 'Full Name', value: basic.full_name },
      { label: 'Mobile Number', value: basic.mobile_number },
      { label: 'Email', value: basic.email_id },
    ]),
    group(groupTitles.product, [
      { label: 'Card Name', value: data.product?.product_name },
      { label: 'Card Category', value: data.product?.product_code },
    ]),
    group(
      groupTitles.applicant,
      [
        { label: 'First Name', value: applicant.first_name },
        { label: 'Last Name', value: applicant.last_name },
        { label: 'Emirates ID Number', value: applicant.emirates_id_number },
        { label: 'Full Name in English', value: applicant.full_name_english },
        { label: 'Full Name in Arabic', value: applicant.full_name_arabic },
        { label: 'Date of Birth', value: applicant.date_of_birth },
        { label: 'Emirates ID Expiry Date', value: applicant.identity_expiry_date },
        { label: 'Occupation', value: applicant.occupation },
        { label: 'Country of Birth', value: labelFor(nationalities(), applicant.country_of_birth) },
        { label: 'Gender', value: labelFor(genderOptions, applicant.gender) },
      ],
      editable(editPaths.applicant),
    ),
    group(
      groupTitles.companyBasic,
      [
        { label: 'Company Name in Arabic', value: company.company_name_arabic },
        { label: 'Company Name in English', value: company.company_name_english },
        { label: 'Company Trade License Number', value: company.trade_license_number },
        {
          label: 'Trade License Issue Date',
          value: formatDisplayDate(company.trade_license_issue_date),
        },
        {
          label: 'Trade License Expiry Date',
          value: formatDisplayDate(company.trade_license_expiry_date),
        },
        { label: 'Company Telephone Number', value: company.company_telephone },
      ],
      editable(editPaths.companyBasic),
    ),
    group(
      groupTitles.companyAdditional,
      [
        { label: 'Holding Company (Y/N)', value: yesNo(company.holding_company_flag) },
        { label: 'Industrial Sector', value: company.industrial_sector },
        { label: 'Company Location', value: countries },
      ],
      editable(editPaths.companyAdditional),
    ),
    corporateShareholderGroup(data.shareholders, editPaths.companyAdditional),
    group(
      groupTitles.bankSignatory,
      [
        { label: 'Corporate IBAN Number', value: company.funding_iban },
        {
          label: 'Are you an authorised signatory in the company?',
          value: yesNo(company.applicant_is_authorised_signatory),
        },
      ],
      editable(editPaths.bankSignatory),
    ),
    group(
      groupTitles.corporateCard,
      [
        { label: 'Applicant Embossing Name', value: card.applicant_embossed_name },
        { label: 'Company Embossing Name', value: card.company_embossed_name },
        {
          label: 'Preferred Language for Communication',
          value: languageLabel(card.preferred_language),
        },
        { label: 'Address Line 1', value: card.address_line1 },
        { label: 'Address Line 2', value: card.address_line2 },
        { label: 'Address Line 3', value: card.address_line3 },
        { label: 'Address Line 4', value: card.address_line4 },
        { label: 'City', value: card.city },
        { label: 'Emirate', value: card.emirate },
      ],
      editable(editPaths.card),
    ),
  ];

  return groups.filter((entry): entry is ReviewGroup => entry !== null);
};

/**
 * The authoriser's review: the corporate sections, from `GET /authorizer/review`,
 * with edit icons only on what the authoriser's own journey can change.
 */
export const buildAuthorizerReviewGroups = (data: AuthorizerReviewResponse): ReviewGroup[] =>
  buildCorporateReviewGroups(data, authorizerEditPaths);

/**
 * Turns the review response into the sections the screen renders.
 *
 * The service returns one entry per screen of the journey; anything it did not
 * send - a status's unused detail block, an unanswered question - is left out
 * rather than shown blank. An unrecognised `screen` is skipped, so a new
 * section added by the backend cannot break this one.
 */
export const buildReviewGroups = (sections: readonly ReviewSection[]): ReviewGroup[] => {
  const groups: (ReviewGroup | null)[] = [];

  for (const section of sections) {
    switch (section.screen) {
      case 'personal_information':
        groups.push(...personalGroups(section.data));
        break;
      case 'verification':
        groups.push(...verificationGroups(section.data));
        break;
      case 'financial_details':
        groups.push(...financialGroups(section.data));
        break;
      case 'additional_details':
        groups.push(...additionalGroups(section.data));
        break;
      case 'card_details':
        groups.push(...cardGroups(section.data));
        break;
      default:
        break;
    }
  }

  return groups.filter((entry): entry is ReviewGroup => entry !== null);
};