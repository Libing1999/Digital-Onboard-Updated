import type { FinancialDetailsForm } from './financialDetails';

/** What the Additional Details (FATCA) screen holds. */
export interface AdditionalDetailsForm {
  usPerson: string;
  tinNumber: string;
  otherTaxResidency: string;
  taxCountry: string;
  otherCountryTin: string;
  otherCountryTinNumber: string;
  /** Why there is no TIN, when "Do you have other country TIN Number?" is No. */
  reasonForNoTin: string;
  hasDeclared: boolean;
}

/** One message per invalid Additional Details field. */
export type AdditionalDetailsErrors = Partial<Record<keyof AdditionalDetailsForm, string>>;

/** What the Card Details screen holds. */
export interface CardDetailsForm {
  embossedName: string;
  /** Corporate journey only; '' on the individual journey. */
  companyEmbossedName: string;
  language: string;
  addressLine1: string;
  addressLine2: string;
  addressLine3: string;
  addressLine4: string;
  city: string;
  /** One of `emirateOptions`. */
  emirate: string;
}

/** One message per invalid Card Details field. */
export type CardDetailsErrors = Partial<Record<keyof CardDetailsForm, string>>;

/* --- Corporate journey only --- */

/** What the Company Details screen holds. */
export interface CompanyDetailsForm {
  /** Scan/photo of the company's trade license. */
  tradeLicenseDocument: File | null;
  companyNameArabic: string;
  companyNameEnglish: string;
  tradeLicenseNumber: string;
  /** ISO `yyyy-mm-dd`, as produced by a date input. */
  issueDate: string;
  expiryDate: string;
  /** Local part only - the +971 dial code is added when submitting. */
  telephoneNumber: string;
}

/** One message per invalid Company Details field. */
export type CompanyDetailsErrors = Partial<Record<keyof CompanyDetailsForm, string>>;

/** One row of the corporate shareholder table. */
export interface CompanyShareholder {
  /** Stable key for the row; never sent to the service. */
  id: string;
  name: string;
  nationality: string;
  /** ISO `yyyy-mm-dd`, as produced by a date input. */
  dateOfBirth: string;
  /** Whole percent, held as text while it is typed. */
  shareholdingPercentage: string;
  /** `Y` or `N`; '' until answered. */
  isSignatory: string;
}

/** One message per invalid cell of a shareholder row. */
export type CompanyShareholderErrors = Partial<
  Record<Exclude<keyof CompanyShareholder, 'id'>, string>
>;

/** What the Company Business Information screen holds. */
export interface CompanyBusinessInformationForm {
  /** `Y` or `N`; '' until answered. */
  isHoldingCompany: string;
  industrialSector: string;
  countriesOfOperation: string[];
  shareholders: CompanyShareholder[];
}

/** Messages for the whole form, with one entry per shareholder row. */
export interface CompanyBusinessInformationErrors {
  isHoldingCompany?: string;
  industrialSector?: string;
  countriesOfOperation?: string;
  /** Shown when no row has been filled in at all. */
  shareholders?: string;
  /** Shown when the percentages add up to more than 100. */
  shareholdingTotal?: string;
  rows?: readonly CompanyShareholderErrors[];
}

/** A blank table row, with the key the list is rendered by. */
export const emptyShareholder = (): CompanyShareholder => ({
  id: crypto.randomUUID(),
  name: '',
  nationality: '',
  dateOfBirth: '',
  shareholdingPercentage: '',
  isSignatory: '',
});

/**
 * The company paperwork, one file per upload field. Only `otherDocument` may
 * be left empty.
 */
export interface CompanyDocumentsForm {
  noObjectionLetter: File | null;
  proofOfAddress: File | null;
  powerOfAttorney: File | null;
  memorandumOfAssociation: File | null;
  bankStatement: File | null;
  certificateOfIncumbency: File | null;
  otherDocument: File | null;
}

/** One message per invalid upload. */
export type CompanyDocumentsErrors = Partial<Record<keyof CompanyDocumentsForm, string>>;

/** What the Company IBAN & Authoriser Check screen holds. */
export interface CompanyFundingForm {
  /** The corporate account the card is loaded from, as a UAE IBAN. */
  fundingIban: string;
  /** `Y` or `N`; '' until answered. */
  isAuthorisedSignatory: string;
  /** The signed self-certification; only asked for from a signatory. */
  fatcaDocument: File | null;
}

/** One message per invalid Company IBAN & Authoriser Check field. */
export type CompanyFundingErrors = Partial<Record<keyof CompanyFundingForm, string>>;

/**
 * What the Authorized Signatory Information screen holds: who receives the
 * application by email to complete and approve it, when the applicant is not
 * an authorised signatory themselves.
 */
export interface AuthorisedSignatoryForm {
  name: string;
  emailAddress: string;
  /** Local part only - the +971 dial code sits beside the field. */
  mobileNumber: string;
}

/** One message per invalid Authorized Signatory Information field. */
export type AuthorisedSignatoryErrors = Partial<Record<keyof AuthorisedSignatoryForm, string>>;

/** What the authoriser's "Tell us about yourself" screen holds. */
export interface AuthorizerPersonalInformationForm {
  /** Whether to go ahead with approving the card request: `Y` or `N`. */
  approval: string;
  title: string;
  fullName: string;
  /** Local part only - the +971 dial code sits beside the field. */
  mobileNumber: string;
  /** What was read off the CAPTCHA image, in capitals. */
  captchaAnswer: string;
}

/** One message per invalid field on the authoriser's personal information screen. */
export type AuthorizerPersonalInformationErrors = Partial<
  Record<keyof AuthorizerPersonalInformationForm, string>
>;

export const financialDetailsDefaults: FinancialDetailsForm = {
  selectedStatus: '',
  companyName: '',
  iban: '',
  monthlyIncome: '',
  proofOfSalary: null,

  tradeLicense: null,
  licenseNumber: '',
  legalBusinessName: '',
  bankStatement: null,

  sponsorEid: null,
  sponsorName: '',
  sponsorDateOfBirth: '',
  sponsorEmiratesIdNumber: '',
  sponsorCountryOfBirth: '',
};

export const companyDetailsDefaults: CompanyDetailsForm = {
  tradeLicenseDocument: null,
  companyNameArabic: '',
  companyNameEnglish: '',
  tradeLicenseNumber: '',
  issueDate: '',
  expiryDate: '',
  telephoneNumber: '',
};

export const companyBusinessInformationDefaults: CompanyBusinessInformationForm = {
  // "Yes" is the answer the screen opens on, so the sector and the countries
  // are asked for straight away.
  isHoldingCompany: 'Y',
  industrialSector: '',
  countriesOfOperation: [],
  // One row to start with; the plus button above the table adds more.
  shareholders: [emptyShareholder()],
};

export const companyDocumentsDefaults: CompanyDocumentsForm = {
  noObjectionLetter: null,
  proofOfAddress: null,
  powerOfAttorney: null,
  memorandumOfAssociation: null,
  bankStatement: null,
  certificateOfIncumbency: null,
  otherDocument: null,
};

export const companyFundingDefaults: CompanyFundingForm = {
  fundingIban: '',
  // "Yes" is the answer the screen opens on, so the declaration is asked for
  // straight away.
  isAuthorisedSignatory: 'Y',
  fatcaDocument: null,
};

export const authorizerPersonalInformationDefaults: AuthorizerPersonalInformationForm = {
  // "Yes" is the answer the screen opens on, as in the design.
  approval: 'Y',
  title: '',
  fullName: '',
  mobileNumber: '',
  captchaAnswer: '',
};

export const authorisedSignatoryDefaults: AuthorisedSignatoryForm = {
  name: '',
  emailAddress: '',
  mobileNumber: '',
};

export const additionalDetailsDefaults: AdditionalDetailsForm = {
  usPerson: 'Y',
  tinNumber: '',
  otherTaxResidency: 'Y',
  taxCountry: '',
  otherCountryTin: 'Y',
  otherCountryTinNumber: '',
  reasonForNoTin: '',
  hasDeclared: false,
};

export const cardDetailsDefaults: CardDetailsForm = {
  embossedName: '',
  companyEmbossedName: '',
  language: 'EN',
  addressLine1: '',
  addressLine2: '',
  addressLine3: '',
  addressLine4: '',
  city: '',
  emirate: '',
};