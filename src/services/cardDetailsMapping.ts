import type { CardDetailsForm, ReviewCardDetailsData } from '@/types';
import { cardDetailsDefaults } from '@/types/formDrafts';
import { cardDetailsContent, languageOptions } from './cardDetailsContent';
import { emirateOptions, findOptionValue } from './referenceData';

/** `EN` or `AR`; anything else keeps the default language. */
const toLanguage = (code: string | undefined): string => {
  const value = code?.trim().toUpperCase();
  return value && languageOptions.some((option) => option.value === value)
    ? value
    : cardDetailsDefaults.language;
};

/**
  * Fills the Card Details form from what the service holds. The emirate comes
 * back as a name and is matched against the dropdown; one that is not offered
 * is left unselected. Every value is held to the same limits typing would impose.
 */
export const toCardDetailsForm = (data: ReviewCardDetailsData): CardDetailsForm => ({
  ...cardDetailsDefaults,
  embossedName: (data.embossed_name ?? '').slice(0, cardDetailsContent.embossedName.maxLength),
  companyEmbossedName: (data.company_embossed_name ?? '').slice(
    0,
    cardDetailsContent.companyEmbossedName.maxLength,
  ),
  language: toLanguage(data.communication_language),
  addressLine1: data.address_line_1 ?? '',
  addressLine2: data.address_line_2 ?? '',
  addressLine3: data.address_line_3 ?? '',
  addressLine4: data.address_line_4 ?? '',
  city: data.city ?? '',
  emirate: findOptionValue(emirateOptions, data.emirate),
});
