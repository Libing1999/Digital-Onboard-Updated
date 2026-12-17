import type {
  CompanyBusinessInformationErrors,
  CompanyBusinessInformationForm,
  CompanyShareholder,
  CompanyShareholderErrors,
} from '@/types';
import { latestDateOfBirth, parseDateValue, startOfToday } from '@/utils/dates';
import { hasOnlyNameCharacters, stripNonDigits, stripNonNameCharacters } from '@/utils/validation';

/** The table takes ten owners at most. */
export const MAX_SHAREHOLDERS = 10;

/** Everyone's share of the company adds up to this at most. */
const MAX_SHAREHOLDING_TOTAL = 100;

export const COMPANY_BUSINESS_MAX_LENGTHS = {
  industrialSector: 200,
  shareholderName: 200,
  /** `100` is the longest a percentage gets. */
  shareholdingPercentage: 3,
} as const;

export const companyBusinessInformationMessages = {
  holdingRequired: 'Please answer whether your company is part of a holding company.',
  industrialSectorRequired: 'Industrial sector is required.',
  countriesRequired: 'Please select at least one country.',
  shareholdersRequired: "Please provide at least one owner or shareholder's details.",
  shareholdingTotal: `The share holding percentages must add up to ${String(
    MAX_SHAREHOLDING_TOTAL,
  )}% or less.`,
  tooManyShareholders: `Up to ${String(MAX_SHAREHOLDERS)} owners or shareholders can be added.`,
  nameRequired: 'Name is required.',
  nameCharacters: 'Only letters and spaces are allowed.',
  nationalityRequired: 'Nationality is required.',
  dateOfBirthRequired: 'Date of Birth is required.',
  dateOfBirthFuture: 'Date of Birth must be in the past.',
  dateOfBirthMinAge: 'The shareholder must be at least 18 years old.',
  percentageRequired: 'Share holding percentage is required.',
  percentageRange: 'Enter a percentage between 1 and 100.',
  signatoryRequired: 'Please answer whether this person is the signatory.',
} as const;

/** A row the applicant has not started filling in is ignored, not flagged. */
export const isEmptyShareholder = (shareholder: CompanyShareholder): boolean =>
  !shareholder.name.trim() &&
  !shareholder.nationality &&
  !shareholder.dateOfBirth &&
  !shareholder.shareholdingPercentage.trim() &&
  !shareholder.isSignatory;

/** Strips characters a field cannot contain, as the value is typed or pasted. */
export const sanitizeShareholderValue = <TField extends keyof CompanyShareholder>(
  field: TField,
  value: CompanyShareholder[TField],
): CompanyShareholder[TField] => {
  if (field === 'name') {
    return stripNonNameCharacters(value);
  }

  if (field === 'shareholdingPercentage') {
    return stripNonDigits(value).slice(
      0,
      COMPANY_BUSINESS_MAX_LENGTHS.shareholdingPercentage,
    );
  }

  return value;
};

/** Caps a top-level text field at its own maximum length. */
export const sanitizeCompanyBusinessValue = (field: 'industrialSector', value: string): string =>
  value.slice(0, COMPANY_BUSINESS_MAX_LENGTHS[field]);

const validateShareholder = (shareholder: CompanyShareholder): CompanyShareholderErrors => {
  const errors: CompanyShareholderErrors = {};

  const name = shareholder.name.trim();
  if (!name) {
    errors.name = companyBusinessInformationMessages.nameRequired;
  } else if (!hasOnlyNameCharacters(name)) {
    errors.name = companyBusinessInformationMessages.nameCharacters;
  }

  if (!shareholder.nationality) {
    errors.nationality = companyBusinessInformationMessages.nationalityRequired;
  }

  const dateOfBirth = parseDateValue(shareholder.dateOfBirth);
  if (!shareholder.dateOfBirth || !dateOfBirth) {
    errors.dateOfBirth = companyBusinessInformationMessages.dateOfBirthRequired;
  } else if (dateOfBirth >= startOfToday()) {
    errors.dateOfBirth = companyBusinessInformationMessages.dateOfBirthFuture;
  } else if (dateOfBirth > latestDateOfBirth()) {
    errors.dateOfBirth = companyBusinessInformationMessages.dateOfBirthMinAge;
  }

  const percentage = Number(shareholder.shareholdingPercentage);
  if (!shareholder.shareholdingPercentage.trim()) {
    errors.shareholdingPercentage = companyBusinessInformationMessages.percentageRequired;
  } else if (!Number.isFinite(percentage) || percentage < 1 || percentage > 100) {
    errors.shareholdingPercentage = companyBusinessInformationMessages.percentageRange;
  }

  if (shareholder.isSignatory !== 'Y' && shareholder.isSignatory !== 'N') {
    errors.isSignatory = companyBusinessInformationMessages.signatoryRequired;
  }

  return errors;
};

/**
 * One message per invalid field, with a row of messages per shareholder. An
 * untouched row is left out entirely, so only what has been started is flagged.
 */
export const validateCompanyBusinessInformation = (
  values: CompanyBusinessInformationForm,
): CompanyBusinessInformationErrors => {
  const errors: CompanyBusinessInformationErrors = {};

  if (values.isHoldingCompany !== 'Y' && values.isHoldingCompany !== 'N') {
    errors.isHoldingCompany = companyBusinessInformationMessages.holdingRequired;
  }

  // The sector and the countries are only asked for on "Yes".
  if (values.isHoldingCompany === 'Y') {
    if (!values.industrialSector.trim()) {
      errors.industrialSector = companyBusinessInformationMessages.industrialSectorRequired;
    }

    if (values.countriesOfOperation.length === 0) {
      errors.countriesOfOperation = companyBusinessInformationMessages.countriesRequired;
    }
  }

  const started = values.shareholders.filter((shareholder) => !isEmptyShareholder(shareholder));
  if (started.length === 0) {
    errors.shareholders = companyBusinessInformationMessages.shareholdersRequired;
  } else if (values.shareholders.length > MAX_SHAREHOLDERS) {
    errors.shareholders = companyBusinessInformationMessages.tooManyShareholders;
  }

  // The rule is about the table as a whole, so it is checked across the rows
  // rather than inside one of them. An unreadable percentage is left to the
  // row's own message.
  const total = started.reduce((sum, shareholder) => {
    const percentage = Number(shareholder.shareholdingPercentage);
    return sum + (Number.isFinite(percentage) ? percentage : 0);
  }, 0);

  if (total > MAX_SHAREHOLDING_TOTAL) {
    errors.shareholdingTotal = companyBusinessInformationMessages.shareholdingTotal;
  }

  errors.rows = values.shareholders.map((shareholder) =>
    isEmptyShareholder(shareholder) ? {} : validateShareholder(shareholder),
  );

  return errors;
};

/** True when nothing anywhere in the form is invalid. */
export const hasNoErrors = (errors: CompanyBusinessInformationErrors): boolean =>
  !errors.isHoldingCompany &&
  !errors.industrialSector &&
  !errors.countriesOfOperation &&
  !errors.shareholders &&
  !errors.shareholdingTotal &&
  (errors.rows ?? []).every((row) => Object.keys(row).length === 0);