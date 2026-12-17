import type { AuthorisedSignatoryForm, ReviewAuthorisedSignatoryData } from '@/types';
import { authorisedSignatoryDefaults } from '@/types/formDrafts';
import { stripNonDigits } from '@/utils/validation';

import { AUTHORISED_SIGNATORY_MAX_LENGTHS } from './authorisedSignatoryValidation';

/** The field holds the local part; a stored `971` or `0` prefix is dropped. */
const toLocalMobile = (value: string | undefined): string =>
  stripNonDigits(value ?? '')
    .replace(/^971/, '')
    .replace(/^0/, '')
    .slice(0, AUTHORISED_SIGNATORY_MAX_LENGTHS.mobileNumber);

/** Fills the Authorized Signatory Information form from what the service holds. */
export const toAuthorisedSignatoryForm = (
  data: ReviewAuthorisedSignatoryData,
): AuthorisedSignatoryForm => ({
  ...authorisedSignatoryDefaults,
  name: (data.authorizer_name ?? '').slice(0, AUTHORISED_SIGNATORY_MAX_LENGTHS.name),
  emailAddress: (data.authorizer_email ?? '').slice(
    0,
    AUTHORISED_SIGNATORY_MAX_LENGTHS.emailAddress,
  ),
  mobileNumber: toLocalMobile(data.authorizer_mobile),
});