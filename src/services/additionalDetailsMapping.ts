import type { AdditionalDetailsForm, ReviewAdditionalDetailsData } from '@/types';
import { additionalDetailsDefaults } from '@/types/formDrafts';
import { useLookupStore } from '@/store/lookupStore';
import { stripNonDigits } from '@/utils/validation';

import {
  OTHER_TIN_MAX_LENGTH,
  REASON_FOR_NO_TIN_MAX_LENGTH,
  US_TIN_LENGTH,
} from './additionalDetailsValidation';
import { findOptionValue } from './referenceData';

/** A `Y`/`N` flag as the chips hold it; anything else keeps the default answer. */
const toYesNo = (flag: string | undefined, fallback: string): string => {
  const value = flag?.trim().toUpperCase();
  return value === 'Y' || value === 'N' ? value : fallback;
};

/**
 * Whether the service actually holds answers for this step. An empty `data`
 * object comes back before the step has been filled in.
 */
const hasSavedAnswers = (data: ReviewAdditionalDetailsData): boolean =>
  Object.values(data).some((value) => typeof value === 'string' && value.trim().length > 0);

/**
 * Fills the FATCA form from what the service holds.
 *
 * The US TIN comes back formatted (`123-45-6789`); only its digits are kept,
 * exactly as typing it would. The tax country comes back as a name and is
 * matched against the dropdown - one that is not offered is left unselected.
 * The declaration box is left unticked: it is a consent, so it is given again.
 */
export const toAdditionalDetailsForm = (
  data: ReviewAdditionalDetailsData,
): AdditionalDetailsForm => ({
  ...additionalDetailsDefaults,
  usPerson: toYesNo(data.us_person_flag, additionalDetailsDefaults.usPerson),
  tinNumber: stripNonDigits(data.us_tin_number ?? '').slice(0, US_TIN_LENGTH),
  otherTaxResidency: toYesNo(
    data.tax_residency_country_flag,
    additionalDetailsDefaults.otherTaxResidency,
  ),
  // The caller loads the nationality list first (see AdditionalDetails).
  taxCountry: findOptionValue(
    useLookupStore.getState().nationalities,
    data.tax_residency_country_name,
  ),
  otherCountryTin: toYesNo(
    data.other_country_tin_number_flag,
    additionalDetailsDefaults.otherCountryTin,
  ),
  otherCountryTinNumber: (data.other_country_tin_number ?? '').slice(0, OTHER_TIN_MAX_LENGTH),
  reasonForNoTin: (data.reason_for_no_tin ?? '').slice(0, REASON_FOR_NO_TIN_MAX_LENGTH),
  // The service does not store the declaration, so it is tracked here: answers
  // coming back mean it was accepted when they were saved. A new form starts
  // unticked, from `additionalDetailsDefaults`.
  hasDeclared: hasSavedAnswers(data),
});