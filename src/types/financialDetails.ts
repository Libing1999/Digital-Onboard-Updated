/** `employment_status` as the capture-financial-details API spells it. */
export type EmploymentStatusCode = 'SALARIED' | 'SELF_EMPLOYED' | 'PENSIONER_DEPENDANT';

/** Document kinds the financial step uploads, one set per employment status. */
export type FinancialDocumentTypeCode =
  | 'SALARY_CERTIFICATE'
  | 'TRADE_LICENSE'
  | 'BUSINESS_BANK_STATEMENT'
  | 'SPONSOR_EID';

/**
 * Every field of the Financial Details step, flat.
 *
 * Only the group matching `selectedStatus` is filled in and validated; the
 * others stay at their defaults so switching status keeps whatever was typed.
 */
export interface FinancialDetailsForm {
  /** '' until a status is picked; one of the `EmploymentStatusId` values. */
  selectedStatus: string;

  /* Salaried */
  companyName: string;
  iban: string;
  monthlyIncome: string;
  proofOfSalary: File | null;

  /* Self employed */
  tradeLicense: File | null;
  licenseNumber: string;
  legalBusinessName: string;
  bankStatement: File | null;

  /* Pensioner & dependent */
  sponsorEid: File | null;
  sponsorName: string;
  sponsorDateOfBirth: string;
  sponsorEmiratesIdNumber: string;
  sponsorCountryOfBirth: string;
}

/** One message per invalid field; an empty object means the form is valid. */
export type FinancialDetailsErrors = Partial<Record<keyof FinancialDetailsForm, string>>;
