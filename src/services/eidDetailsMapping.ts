import type {
  AuthorizerVerificationData,
  EidDetailsForm,
  VerificationDocument,
  VerificationSnapshot,
} from '@/types';
import { fileFromDocument } from '@/utils/files';

/** An untouched form; also what a failed or empty read-back falls back to. */
export const emptyEidDetails: EidDetailsForm = {
  frontDocument: null,
  backDocument: null,
  eidNumber: '',
  expiryDate: '',
  fullName: '',
  arabicName: '',
  dateOfBirth: '',
  countryOfBirth: '',
  profession: '',
  aliasName: '',
  gender: '',
  placeOfResidence: '',
  hasDualNationality: '',
  dualNationalityCountries: [],
};

/** Joins the parts of a name, ignoring the ones the service left out. */
const fullName = (first: string | undefined, last: string | undefined): string =>
  [first, last].filter((part) => part && part.trim().length > 0).join(' ');

/**
 * The document of one side of the card, rebuilt from the base64 sent back. The
 * authoriser's read-back codes it with an `AUTHORIZER_` prefix.
 */
const documentFor = (
  documents: VerificationDocument[] | undefined,
  code: 'EID_FRONT' | 'EID_BACK',
): File | null => {
  return fileFromDocument(
    documents?.find(
      (document) =>
        document.document_type_code === code ||
        document.document_type_code === `AUTHORIZER_${code}`,
    ),
  );
};

/**
 * Fills the form from what the service holds.
 *
 * `emirates_id_number_masked` (`7938*******7225`) is shown as it is, so the
 * applicant recognises it; validation asks for the full number before Continue,
 * so the masked text is never posted. The read-back returns each document's
 * contents as base64, so the two uploads are rebuilt and shown as attached.
 *
 * The GET /applications/verification response now returns alias_name, gender,
 * dual_nationality_flag, dual_nationality_countries, and place_of_residence,
 * so these are seeded from the snapshot when present.
 */
export const toEidDetailsForm = (snapshot: VerificationSnapshot): EidDetailsForm => ({
  ...emptyEidDetails,
  frontDocument: documentFor(snapshot.documents, 'EID_FRONT'),
  backDocument: documentFor(snapshot.documents, 'EID_BACK'),
  eidNumber: snapshot.emirates_id_number_masked ?? '',
  expiryDate: snapshot.expiry_date ?? '',
  fullName: fullName(snapshot.first_name, snapshot.last_name),
  arabicName: snapshot.applicant_name_arabic ?? '',
  dateOfBirth: snapshot.date_of_birth ?? '',
  countryOfBirth: snapshot.country_of_birth ?? '',
  profession: snapshot.occupation ?? '',
  aliasName: snapshot.alias_name ?? '',
  gender: snapshot.gender ?? '',
  placeOfResidence: snapshot.place_of_residence ?? '',
  hasDualNationality: snapshot.dual_nationality_flag ?? '',
  dualNationalityCountries: snapshot.dual_nationality_countries ?? [],
});

/**
 * Fills the form from the authoriser's read-back, which uses the capture
 * call's names: the number comes back whole, and the English name in one piece.
 * The uploads only show as attached when the documents carry `file_base64`.
 */
export const toAuthorizerEidDetailsForm = (data: AuthorizerVerificationData): EidDetailsForm => ({
  ...emptyEidDetails,
  frontDocument: documentFor(data.documents, 'EID_FRONT'),
  backDocument: documentFor(data.documents, 'EID_BACK'),
  eidNumber: data.emirates_id_number ?? '',
  expiryDate: data.identity_expiry_date ?? '',
  fullName: data.name_english ?? '',
  arabicName: data.name_arabic ?? '',
  dateOfBirth: data.date_of_birth ?? '',
  countryOfBirth: data.country_of_birth ?? '',
  profession: data.occupation ?? '',
  aliasName: data.alias_name ?? '',
  gender: data.gender ?? '',
  placeOfResidence: data.place_of_residence ?? '',
  hasDualNationality: data.dual_nationality_flag ?? '',
  dualNationalityCountries: data.dual_nationality_countries ?? [],
});