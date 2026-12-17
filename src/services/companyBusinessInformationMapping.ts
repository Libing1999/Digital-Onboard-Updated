import type {
  CompanyBusinessInformationForm,
  CompanyShareholder,
  ReviewCompanyBusinessInformationData,
} from '@/types';
import { emptyShareholder } from '@/types/formDrafts';
import { companyBusinessInformationDefaults } from '@/types/formDrafts';

import { COMPANY_BUSINESS_MAX_LENGTHS } from './companyBusinessInformationValidation';

/** A `Y`/`N` answer as the chips hold it; anything else leaves it unanswered. */
const toYesNo = (flag: string | undefined): string => {
  const value = flag?.trim().toUpperCase();
  return value === 'Y' || value === 'N' ? value : '';
};

/** The service sends the percentage as a number; the field holds text. */
const toPercentage = (value: number | string | undefined): string => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(Math.round(value));
  }
  return (value ?? '').toString().trim().slice(0, COMPANY_BUSINESS_MAX_LENGTHS.shareholdingPercentage);
};

/**
 * Fills the form from what the service holds. Shareholders keep the order the
 * service gives them in `display_order`. The design shows two rows, so a
 * read-back with fewer is padded out to keep the table looking the same.
 */
export const toCompanyBusinessInformationForm = (
  data: ReviewCompanyBusinessInformationData,
): CompanyBusinessInformationForm => {
  const ordered = [...(data.shareholders ?? [])].sort(
    (first, second) =>
      (first.display_order ?? Number.MAX_SAFE_INTEGER) -
      (second.display_order ?? Number.MAX_SAFE_INTEGER),
  );
  const shareholders: CompanyShareholder[] = ordered.map((shareholder) => ({
    id: crypto.randomUUID(),
    name: (shareholder.name ?? '').slice(0, COMPANY_BUSINESS_MAX_LENGTHS.shareholderName),
    nationality: shareholder.nationality_code ?? '',
    dateOfBirth: shareholder.date_of_birth ?? '',
    shareholdingPercentage: toPercentage(shareholder.shareholding_percentage),
    isSignatory: toYesNo(shareholder.is_approving_signatory),
  }));

  while (shareholders.length < companyBusinessInformationDefaults.shareholders.length) {
    shareholders.push(emptyShareholder());
  }

  return {
    isHoldingCompany: toYesNo(data.holding_company_flag),
    industrialSector: (data.industrial_sector ?? '').slice(
      0,
      COMPANY_BUSINESS_MAX_LENGTHS.industrialSector,
    ),
    countriesOfOperation: [...(data.country_codes ?? [])],
    shareholders,
  };
};