/** Shape of the Emirates ID details form. */
export interface EidDetailsForm {
  /** Scan/photo of the front of the card. */
  frontDocument: File | null;
  /** Scan/photo of the back of the card. */
  backDocument: File | null;
  /** 15 digits, no separators. */
  eidNumber: string;
  expiryDate: string;
  /** Applicant name in English. */
  fullName: string;
  arabicName: string;
  /** ISO `yyyy-mm-dd`, as produced by a date input. */
  dateOfBirth: string;
  countryOfBirth: string;
  profession: string;
  aliasName: string;
  /** `M`, `F` or `O`, as the chips hold it. */
  gender: string;
  placeOfResidence: string;
  /** `Y` or `N`; '' until the applicant answers. */
  hasDualNationality: string;
  /** ISO 3166-1 alpha-3 codes, only while dual nationality is `Y`. */
  dualNationalityCountries: string[];
}

export type EidDetailsErrors = Partial<Record<keyof EidDetailsForm, string>>;