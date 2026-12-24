import type {
  AdditionalDetailsForm,
  ApplicationReviewResponse,
  CorporateReviewResponse,
  AuthorizerReviewResponse,
  AuthorizerConfirmResponse,
  CaptchaResponse,
  CaptureAdditionalDetailsPayload,
  CaptureAdditionalDetailsResponse,
  CaptureCardDetailsPayload,
  CaptureCardDetailsResponse,
  CaptureCorporateCardDetailsPayload,
  CaptureCompanyBusinessInformationPayload,
  CaptureCompanyBusinessInformationResponse,
  CaptureCompanyDetailsPayload,
  CaptureCompanyDetailsResponse,
  CaptureCompanyDocumentsPayload,
  CaptureCompanyDocumentsResponse,
  CompanyDocumentsResponse,
  CorporateCardDetailsResponse,
  CaptureCompanyFundingPayload,
  AuthorizerCaptureFundingPayload,
  CaptureAuthorisedSignatoryPayload,
  CaptureAuthorisedSignatoryResponse,
  AuthorisedSignatoryForm,
  AuthorisedSignatoryResponse,
  CaptureCompanyFundingResponse,
  CompanyFundingForm,
  CompanyFundingResponse,
  CompanyBusinessInformationForm,
  CompanyBusinessInformationResponse,
  CompanyDetailsForm,
  CompanyDetailsResponse,
  UploadedCompanyDocument,
  CardDetailsForm,
  CaptureFinancialDetailsPayload,
  CaptureFinancialDetailsResponse,
  CaptureDeclarationPayload,
  CaptureDeclarationResponse,
  CompleteApplicationPayload,
  CompleteApplicationResponse,
  DeclarationVersionResponse,
  DocumentTypeCode,
  EmploymentStatusCode,
  FinancialDetailsForm,
  FinancialDetailsResponse,
  AdditionalDetailsResponse,
  CardDetailsResponse,
  UploadedDocument,
  UploadedFinancialDocument,
  EidDedupePayload,
  EidDedupeResponse,
  EidDocumentTypeCode,
  SendOtpPayload,
  SendOtpResponse,
  UploadDocumentResponse,
  UploadedEidDocument,
  EidDetailsForm,
  VerificationResponse,
  VerifyEidPayload,
  VerifyEidResponse,
  PersonalInformationForm,
  ResumeApplicationPayload,
  ConsumeAuthorizerLinkPayload,
  ConsumeAuthorizerLinkResponse,
  AuthorizerStartPayload,
  AuthorizerStartResponse,
  AuthorizerCompletePayload,
  AuthorizerCompleteResponse,
  AuthorizerCaptureEidPayload,
  AuthorizerVerificationData,
  AuthorizerVerificationResponse,
  AuthorizerPersonalInformationForm,
  ResumeApplicationResponse,
  StartApplicationPayload,
  StartApplicationResponse,
  StartFaceVerificationResponse,
  VerifyEmailOtpResponse,
  VerifyJourneyOtpPayload,
  VerifyMobileOtpResponse,
  VerifyOtpPayload,
  VerifyOtpResponse,
} from '@/types';
import { isCorporateJourney } from '@/services/sessionCodes';
import type { SavedDocumentRef } from '@/utils/files';
import { normalizeUaeMobile, splitFullName } from '@/utils/validation';

import { isEmptyShareholder } from '../companyBusinessInformationValidation';

import { getJson, postEmpty, postFormData, postJson } from './client';

/**
 * Endpoint path, appended to `VITE_API_BASE_URL`.
 * Full URL: {VITE_API_BASE_URL}/applications/start
 */
export const START_ENDPOINT = '/applications/start';
/** Full URL: {VITE_API_BASE_URL}/captcha */
export const CAPTCHA_ENDPOINT = '/captcha';
/** Full URL: {VITE_API_BASE_URL}/applications/verify-email-otp */
export const VERIFY_EMAIL_OTP_ENDPOINT = '/applications/verify-email-otp';
/** Full URL: {VITE_API_BASE_URL}/applications/verify-mobile-otp */
export const VERIFY_MOBILE_OTP_ENDPOINT = '/applications/verify-mobile-otp';
/** Full URL: {VITE_API_BASE_URL}/applications/capture-personal-info */
export const COMPLETE_ENDPOINT = '/applications/capture-personal-info';
/** Full URL: {VITE_API_BASE_URL}/verify-otp */
export const VERIFY_OTP_ENDPOINT = '/verify-otp';
/** Full URL: {VITE_API_BASE_URL}/resume */
export const RESUME_ENDPOINT = '/resume';
/** Authoriser journey. Full URL: {VITE_API_BASE_URL}/authorizer/consume-link */
export const AUTHORIZER_CONSUME_LINK_ENDPOINT = '/authorizer/consume-link';
/** Authoriser journey. Full URL: {VITE_API_BASE_URL}/authorizer/start */
export const AUTHORIZER_START_ENDPOINT = '/authorizer/start';
/** Authoriser journey. Full URL: {VITE_API_BASE_URL}/authorizer/capture-personal-info */
export const AUTHORIZER_COMPLETE_ENDPOINT = '/authorizer/capture-personal-info';
/** Full URL: {VITE_API_BASE_URL}/send-otp */
export const SEND_OTP_ENDPOINT = '/send-otp';
/** Full URL: {VITE_API_BASE_URL}/applications/eid-dedupe-check */
export const EID_DEDUPE_ENDPOINT = '/applications/eid-dedupe-check';
/** Full URL: {VITE_API_BASE_URL}/applications/documents */
export const DOCUMENTS_ENDPOINT = '/applications/documents';
/** Full URL: {VITE_API_BASE_URL}/applications/verification */
export const VERIFICATION_ENDPOINT = '/applications/verification';
/** Full URL: {VITE_API_BASE_URL}/applications/financial-details */
export const FINANCIAL_DETAILS_ENDPOINT = '/applications/financial-details';
/** Full URL: {VITE_API_BASE_URL}/applications/additional-details */
export const ADDITIONAL_DETAILS_ENDPOINT = '/applications/additional-details';
/** Full URL: {VITE_API_BASE_URL}/applications/card-details */
export const CARD_DETAILS_ENDPOINT = '/applications/card-details';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/company-details */
export const COMPANY_DETAILS_ENDPOINT = '/applications/company-details';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/capture-company-details */
export const CAPTURE_COMPANY_DETAILS_ENDPOINT = '/applications/capture-company-details';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/company-business */
export const COMPANY_BUSINESS_INFORMATION_ENDPOINT = '/applications/company-business';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/corporate-card-details */
export const CORPORATE_CARD_DETAILS_ENDPOINT = '/applications/corporate-card-details';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/capture-company-documents */
export const CAPTURE_COMPANY_DOCUMENTS_ENDPOINT = '/applications/capture-company-documents';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/company-documents */
export const COMPANY_DOCUMENTS_ENDPOINT = '/applications/company-documents';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/company-funding */
export const COMPANY_FUNDING_ENDPOINT = '/applications/company-funding';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/capture-company-funding */
export const CAPTURE_COMPANY_FUNDING_ENDPOINT = '/applications/capture-company-funding';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/authorizer-details */
export const AUTHORIZER_DETAILS_ENDPOINT = '/applications/authorizer-details';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/capture-authorizer-details */
export const CAPTURE_AUTHORIZER_DETAILS_ENDPOINT = '/applications/capture-authorizer-details';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/capture-company-business */
export const CAPTURE_COMPANY_BUSINESS_INFORMATION_ENDPOINT =
  '/applications/capture-company-business';
/** Full URL: {VITE_API_BASE_URL}/lookups/salutations */
export const SALUTATIONS_ENDPOINT = '/lookups/salutations';
/** Full URL: {VITE_API_BASE_URL}/lookups/nationalities */
export const NATIONALITIES_ENDPOINT = '/lookups/nationalities';
/** Full URL: {VITE_API_BASE_URL}/applications/review */
export const REVIEW_ENDPOINT = '/applications/review';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/corporate-review */
export const CORPORATE_REVIEW_ENDPOINT = '/applications/corporate-review';
/** Full URL: {VITE_API_BASE_URL}/applications/declaration-version */
export const DECLARATION_VERSION_ENDPOINT = '/applications/declaration-version';
/** Full URL: {VITE_API_BASE_URL}/applications/capture-declaration */
export const CAPTURE_DECLARATION_ENDPOINT = '/applications/capture-declaration';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/submit-corporate */
export const SUBMIT_CORPORATE_ENDPOINT = '/applications/submit-corporate';
/** Full URL: {VITE_API_BASE_URL}/applications/capture-additional-details */
export const CAPTURE_ADDITIONAL_DETAILS_ENDPOINT = '/applications/capture-additional-details';
/** Full URL: {VITE_API_BASE_URL}/applications/capture-card-details */
export const CAPTURE_CARD_DETAILS_ENDPOINT = '/applications/capture-card-details';
/** Corporate journey. Full URL: {VITE_API_BASE_URL}/applications/capture-corporate-card-details */
export const CAPTURE_CORPORATE_CARD_DETAILS_ENDPOINT =
  '/applications/capture-corporate-card-details';
/** Full URL: {VITE_API_BASE_URL}/applications/capture-financial-details */
export const CAPTURE_FINANCIAL_DETAILS_ENDPOINT = '/applications/capture-financial-details';
/** Full URL: {VITE_API_BASE_URL}/applications/capture-eid */
export const CAPTURE_EID_ENDPOINT = '/applications/capture-eid';
/** Authoriser journey. Full URL: {VITE_API_BASE_URL}/authorizer/capture-eid */
export const AUTHORIZER_CAPTURE_EID_ENDPOINT = '/authorizer/capture-eid';
/** Authoriser journey. Full URL: {VITE_API_BASE_URL}/authorizer/verification */
export const AUTHORIZER_VERIFICATION_ENDPOINT = '/authorizer/verification';
/** Authoriser journey. Full URL: {VITE_API_BASE_URL}/authorizer/capture-funding */
export const AUTHORIZER_CAPTURE_FUNDING_ENDPOINT = '/authorizer/capture-funding';
/** Authoriser journey. Full URL: {VITE_API_BASE_URL}/authorizer/review */
export const AUTHORIZER_REVIEW_ENDPOINT = '/authorizer/review';
/** The authoriser's confirm on the review; it takes no body. */
export const AUTHORIZER_CONFIRM_ENDPOINT = '/authorizer/confirm';
/** Full URL: {VITE_API_BASE_URL}/applications/face-verification/start */
export const FACE_VERIFICATION_START_ENDPOINT = '/applications/face-verification/start';

/**
 * The text to show for a `FAILED` reply. The service puts its wording in
 * `message` on success and under `error` on failure, so both are tried before
 * falling back to something the applicant can act on.
 */
export const failureMessage = (response: {
  message?: string;
  error?: { message?: string };
}): string =>
  response.message?.trim() ||
  response.error?.message?.trim() ||
  'Something went wrong. Please try again.';

/**
 * The step the service wants next, upper-cased and trimmed, or '' when it did
 * not say. The journey calls answer with `EMAIL_OTP_REQUIRED`,
 * `MOBILE_OTP_REQUIRED` or `CAPTURE_PERSONAL_INFO`.
 */
export const nextAction = (response: { next_action?: string }): string =>
  response.next_action?.trim().toUpperCase() ?? '';

/**
 * True when the service turned the start call down over the CAPTCHA, rather
 * than for a reason the applicant cannot do anything about. Matched on the
 * wording because the service has no dedicated field for it; a false negative
 * only means the applicant is sent to the failure screen, as before.
 */
export const isCaptchaFailure = (detail: { code?: string; message?: string }): boolean =>
  `${detail.code ?? ''} ${detail.message ?? ''}`.toUpperCase().includes('CAPTCHA');

/** Codes identifying the application, taken from the entry URL, not hard-coded here. */
export interface OnboardingSessionCodes {
  productCode: string;
  requestModeCode: string;
}

/**
 * E.164, e.g. +971501234567. The fields hold the local part only, with the
 * country code shown beside them, so it is added here. Used for the company
 * telephone number too.
 */
const toInternationalMobileNumber = (value: string): string => `+971${normalizeUaeMobile(value)}`;

/** Maps the form state, session codes and CAPTCHA onto the start contract. */
export const buildStartApplicationPayload = (
  values: PersonalInformationForm,
  { productCode, requestModeCode }: OnboardingSessionCodes,
  captchaId: string,
): StartApplicationPayload => ({
  product_code: productCode,
  request_mode_code: requestModeCode,
  email_id: values.emailAddress.trim(),
  mobile_number: toInternationalMobileNumber(values.mobileNumber),
  captcha_id: captchaId,
  captcha_answer: values.captchaAnswer.trim(),
});

/** Maps the same values onto the complete contract, with the journey it belongs to. */
export const buildCompleteApplicationPayload = (
  values: PersonalInformationForm,
  { productCode, requestModeCode }: OnboardingSessionCodes,
  journeyId: string,
): CompleteApplicationPayload => {
  const { firstName, lastName } = splitFullName(values.fullName);

  return {
    journey_id: journeyId,
    product_code: productCode,
    request_mode_code: requestModeCode,
    mobile_number: toInternationalMobileNumber(values.mobileNumber),
    email_id: values.emailAddress.trim(),
    personal_information: {
      title: values.title,
      first_name: firstName,
      last_name: lastName,
    },
  };
};

/**
 * Title dropdown values. Not authenticated: Personal Information needs it
 * before there is a session. The shape is read by `toLookupOptions`.
 */
export const fetchSalutations = async (): Promise<unknown> =>
  getJson<unknown>(SALUTATIONS_ENDPOINT);

/** Country list used by every country dropdown. Not authenticated. */
export const fetchNationalities = async (): Promise<unknown> =>
  getJson<unknown>(NATIONALITIES_ENDPOINT);

/** A fresh CAPTCHA: an id to quote and an image to show. Not authenticated. */
export const fetchCaptcha = async (): Promise<CaptchaResponse> =>
  getJson<CaptchaResponse>(CAPTCHA_ENDPOINT);

/**
 * Opens the journey: the service checks the CAPTCHA, looks for a journey
 * already under way, then emails a code. Nothing is written to the database
 * until `completeApplication`.
 */
export const startApplication = async (
  values: PersonalInformationForm,
  codes: OnboardingSessionCodes,
  captchaId: string,
): Promise<StartApplicationResponse> =>
  postJson<StartApplicationResponse, StartApplicationPayload>(
    START_ENDPOINT,
    buildStartApplicationPayload(values, codes, captchaId),
  );

/** Verifies the emailed code. The same call texts the mobile code. */
export const verifyEmailOtp = async (
  payload: VerifyJourneyOtpPayload,
): Promise<VerifyEmailOtpResponse> =>
  postJson<VerifyEmailOtpResponse, VerifyJourneyOtpPayload>(VERIFY_EMAIL_OTP_ENDPOINT, payload);

/** Verifies the texted code. Only the journey is updated; nothing is stored yet. */
export const verifyMobileOtp = async (
  payload: VerifyJourneyOtpPayload,
): Promise<VerifyMobileOtpResponse> =>
  postJson<VerifyMobileOtpResponse, VerifyJourneyOtpPayload>(VERIFY_MOBILE_OTP_ENDPOINT, payload);

/**
 * Writes the application and answers with the access token. Called straight
 * after the mobile code is accepted, without a screen of its own.
 */
export const completeApplication = async (
  payload: CompleteApplicationPayload,
): Promise<CompleteApplicationResponse> =>
  postJson<CompleteApplicationResponse, CompleteApplicationPayload>(COMPLETE_ENDPOINT, payload);

/** The authoriser's answers as both of their calls send them. */
const toAuthorizerDetails = (values: AuthorizerPersonalInformationForm) => ({
  proceed_with_approval: values.approval === 'N' ? ('N' as const) : ('Y' as const),
  title: values.title,
  full_name: values.fullName.trim(),
  // Not asked for on a "No"; sent empty rather than as a bare dial code.
  mobile_number: values.mobileNumber ? toInternationalMobileNumber(values.mobileNumber) : '',
});

/**
 * Maps the authoriser's first screen, its CAPTCHA, application and the journey
 * the consume-link call opened onto the start contract.
 */
export const buildAuthorizerStartPayload = (
  values: AuthorizerPersonalInformationForm,
  applicationId: number,
  journeyId: string,
  captchaId: string,
): AuthorizerStartPayload => ({
  journey_id: journeyId,
  application_id: applicationId,
  ...toAuthorizerDetails(values),
  captcha_id: captchaId,
  captcha_answer: values.captchaAnswer.trim(),
});

/**
 * Opens the authoriser's journey: the service checks the CAPTCHA, then sends
 * the email code. Nothing is stored until `completeAuthorizer`.
 */
export const startAuthorizer = async (
  payload: AuthorizerStartPayload,
): Promise<AuthorizerStartResponse> =>
  postJson<AuthorizerStartResponse, AuthorizerStartPayload>(AUTHORIZER_START_ENDPOINT, payload);

/** Maps the same answers onto the complete contract, with the journey they belong to. */
export const buildAuthorizerCompletePayload = (
  values: AuthorizerPersonalInformationForm,
  applicationId: number,
  journeyId: string,
): AuthorizerCompletePayload => ({
  journey_id: journeyId,
  application_id: applicationId,
  ...toAuthorizerDetails(values),
});

/**
 * Writes the authoriser's profile and answers with the access token. Called
 * straight after the mobile code is accepted, as the applicant's complete is.
 */
export const completeAuthorizer = async (
  payload: AuthorizerCompletePayload,
): Promise<AuthorizerCompleteResponse> =>
  postJson<AuthorizerCompleteResponse, AuthorizerCompletePayload>(
    AUTHORIZER_COMPLETE_ENDPOINT,
    payload,
  );

/**
 * Validates the resume link from the email. On success the service has already
 * sent a fresh OTP, so the OTP screen follows immediately.
 */
export const resumeApplication = async (token: string): Promise<ResumeApplicationResponse> =>
  postJson<ResumeApplicationResponse, ResumeApplicationPayload>(RESUME_ENDPOINT, { token });

/**
 * Validates the link emailed to a corporate application's authorised
 * signatory: the token and the application it belongs to, both from the URL.
 */
export const consumeAuthorizerLink = async (
  payload: ConsumeAuthorizerLinkPayload,
): Promise<ConsumeAuthorizerLinkResponse> =>
  postJson<ConsumeAuthorizerLinkResponse, ConsumeAuthorizerLinkPayload>(
    AUTHORIZER_CONSUME_LINK_ENDPOINT,
    payload,
  );

/** Verifies the one-time code against the application created earlier. */
export const verifyOtp = async (payload: VerifyOtpPayload): Promise<VerifyOtpResponse> =>
  postJson<VerifyOtpResponse, VerifyOtpPayload>(VERIFY_OTP_ENDPOINT, payload);

/** File size in whole kilobytes, at least 1. */
export const toFileSizeKb = (file: File): number => Math.max(Math.round(file.size / 1024), 1);

/**
 * Pairs an uploaded file with the id the upload returned, in the shape the
 * capture call expects.
 */
export const toUploadedDocument = <TCode extends DocumentTypeCode>(
  file: File,
  documentTypeCode: TCode,
  documentId: string,
): UploadedDocument<TCode> => ({
  document_type_code: documentTypeCode,
  document_id: documentId,
  document_name: file.name,
  file_content_type: file.type || 'application/octet-stream',
  file_size_kb: toFileSizeKb(file),
});

/**
 * Reads back the funding account, the signatory answer and the signed FATCA
 * declaration, on the corporate journey. Authenticated.
 */
export const fetchCompanyFunding = async (): Promise<CompanyFundingResponse> =>
  getJson<CompanyFundingResponse>(COMPANY_FUNDING_ENDPOINT);

/**
 * Builds the authorised signatory body: the name and email as entered, the
 * mobile number in E.164 like the applicant's own.
 */
export const buildAuthorisedSignatoryPayload = (
  values: AuthorisedSignatoryForm,
): CaptureAuthorisedSignatoryPayload => ({
  authorizer_name: values.name.trim(),
  authorizer_email: values.emailAddress.trim(),
  authorizer_mobile: toInternationalMobileNumber(values.mobileNumber),
});

/** Corporate journey: records the company's authorised signatory. */
export const captureAuthorisedSignatory = async (
  values: AuthorisedSignatoryForm,
): Promise<CaptureAuthorisedSignatoryResponse> =>
  postJson<CaptureAuthorisedSignatoryResponse, CaptureAuthorisedSignatoryPayload>(
    CAPTURE_AUTHORIZER_DETAILS_ENDPOINT,
    buildAuthorisedSignatoryPayload(values),
  );

/** Corporate journey: reads back the authorised signatory already captured. */
export const fetchAuthorisedSignatory = async (): Promise<AuthorisedSignatoryResponse> =>
  getJson<AuthorisedSignatoryResponse>(AUTHORIZER_DETAILS_ENDPOINT);

/**
 * Builds the capture-company-funding body. The declaration arrives already
 * uploaded, so this only carries the id that upload returned - and nothing at
 * all when the applicant is not the authorised signatory.
 */
export const buildCaptureCompanyFundingPayload = (
  values: CompanyFundingForm,
  documents: UploadedCompanyDocument[],
): CaptureCompanyFundingPayload => ({
  funding_iban: values.fundingIban.trim().toUpperCase(),
  applicant_is_authorised_signatory: values.isAuthorisedSignatory,
  documents,
});

/** Corporate journey: records the funding account against the application. */
export const captureCompanyFunding = async (
  payload: CaptureCompanyFundingPayload,
): Promise<CaptureCompanyFundingResponse> =>
  postJson<CaptureCompanyFundingResponse, CaptureCompanyFundingPayload>(
    CAPTURE_COMPANY_FUNDING_ENDPOINT,
    payload,
  );

/**
 * Builds the authoriser's capture-funding body: the corporate IBAN and the
 * signed declaration, already uploaded. The authoriser is the signatory, so
 * there is no signatory answer to send.
 */
export const buildAuthorizerCaptureFundingPayload = (
  values: CompanyFundingForm,
  documents: UploadedCompanyDocument[],
): AuthorizerCaptureFundingPayload => ({
  funding_iban: values.fundingIban.trim().toUpperCase(),
  documents,
});

/** Authoriser journey: records the funding account and the signed FATCA form. */
export const captureAuthorizerFunding = async (
  payload: AuthorizerCaptureFundingPayload,
): Promise<CaptureCompanyFundingResponse> =>
  postJson<CaptureCompanyFundingResponse, AuthorizerCaptureFundingPayload>(
    AUTHORIZER_CAPTURE_FUNDING_ENDPOINT,
    payload,
  );

/**
 * Builds the capture-company-documents body. Documents arrive already uploaded
 * through the upload endpoint, so this only carries the ids those uploads
 * returned - or, for one already on file, the id it was saved with.
 */
export const buildCaptureCompanyDocumentsPayload = (
  documents: UploadedCompanyDocument[],
): CaptureCompanyDocumentsPayload => ({ documents });

/**
 * Corporate journey: reads back the company paperwork already on file, each
 * document with its contents. Authenticated.
 */
export const fetchCompanyDocuments = async (): Promise<CompanyDocumentsResponse> =>
  getJson<CompanyDocumentsResponse>(COMPANY_DOCUMENTS_ENDPOINT);

/** Corporate journey: records the company paperwork against the application. */
export const captureCompanyDocuments = async (
  payload: CaptureCompanyDocumentsPayload,
): Promise<CaptureCompanyDocumentsResponse> =>
  postJson<CaptureCompanyDocumentsResponse, CaptureCompanyDocumentsPayload>(
    CAPTURE_COMPANY_DOCUMENTS_ENDPOINT,
    payload,
  );
/** The same shape as an upload produces, for a document the service already
* holds - its id is reused instead of uploading the file again.
*/
export const toSavedDocument = <TCode extends DocumentTypeCode>(
  saved: SavedDocumentRef,
  documentTypeCode: TCode,
): UploadedDocument<TCode> => ({
  document_type_code: documentTypeCode,
  document_id: saved.documentId,
  document_name: saved.documentName,
  file_content_type: saved.fileContentType,
  file_size_kb: saved.fileSizeKb,
});

/** Step 1: does a card already exist for this Emirates ID? Returns `card_id`. */
export const eidDedupeCheck = async (emiratesIdNumber: string): Promise<EidDedupeResponse> =>
  postJson<EidDedupeResponse, EidDedupePayload>(EID_DEDUPE_ENDPOINT, {
    emirates_id_number: emiratesIdNumber,
  });

/**
 * Uploads one file and returns the `document_id` the capture calls need. Used
 * by every step that carries documents.
 *
 * multipart/form-data with a `file` part and a plain `document_type_code`
 * field - not a JSON blob. The browser sets the Content-Type so the multipart
 * boundary is generated for us.
 */
export const uploadDocument = async (
  file: File,
  documentType: DocumentTypeCode,
): Promise<UploadDocumentResponse> => {
  const form = new FormData();
  form.append('file', file, file.name);
  form.append('document_type_code', documentType);

  return postFormData<UploadDocumentResponse>(DOCUMENTS_ENDPOINT, form);
};

/** Steps 2 and 3 of the Emirates ID sequence: upload one side of the card. */
export const uploadEidDocument = async (
  file: File,
  documentType: EidDocumentTypeCode,
): Promise<UploadDocumentResponse> => uploadDocument(file, documentType);

/**
 * Builds the capture body from the form plus the ids the earlier steps
 * returned: `card_id` from dedupe and one `documentId` per upload.
 */
export const buildCaptureEidPayload = (
  values: EidDetailsForm,
  cardId: string,
  documents: UploadedEidDocument[],
): VerifyEidPayload => {
  const englishName = splitFullName(values.fullName);

  return {
    id_type: 'EID',
    emirates_id_number: values.eidNumber,
    card_id: cardId,
    first_name: englishName.firstName,
    last_name: englishName.lastName,
    applicant_name_arabic: values.arabicName.trim(),
    date_of_birth: values.dateOfBirth,
    expiry_date: values.expiryDate,
    occupation: values.profession.trim(),
    country_of_birth: values.countryOfBirth,
    alias_name: values.aliasName.trim(),
    gender: values.gender,
    place_of_residence: values.placeOfResidence.trim(),
    dual_nationality_flag: values.hasDualNationality === 'Y' ? 'Y' : 'N',
    dual_nationality_countries:
      values.hasDualNationality === 'Y' ? values.dualNationalityCountries : [],
    documents,
  };
};

/** Step 4: persist the Emirates ID details against the application. */
export const captureEid = async (payload: VerifyEidPayload): Promise<VerifyEidResponse> =>
  postJson<VerifyEidResponse, VerifyEidPayload>(CAPTURE_EID_ENDPOINT, payload);

/**
 * Builds the authoriser's capture-eid body from the same form. The names go
 * whole rather than split, the expiry has its own name, there is no card id,
 * and each side of the card is coded `AUTHORIZER_EID_FRONT` / `_BACK`.
 */
export const buildAuthorizerCaptureEidPayload = (
  values: EidDetailsForm,
  documents: UploadedEidDocument[],
): AuthorizerCaptureEidPayload => ({
  emirates_id_number: values.eidNumber,
  identity_expiry_date: values.expiryDate,
  name_english: values.fullName.trim(),
  name_arabic: values.arabicName.trim(),
  date_of_birth: values.dateOfBirth,
  country_of_birth: values.countryOfBirth,
  occupation: values.profession.trim(),
  alias_name: values.aliasName.trim(),
  gender: values.gender,
  place_of_residence: values.placeOfResidence.trim(),
  dual_nationality_flag: values.hasDualNationality === 'Y' ? 'Y' : 'N',
  dual_nationality_countries:
    values.hasDualNationality === 'Y' ? values.dualNationalityCountries : [],
  documents: documents.map((document) => ({
    ...document,
    document_type_code: `AUTHORIZER_${document.document_type_code}` as const,
  })),
});

/** Authoriser journey: records the authoriser's own Emirates ID. */
export const captureAuthorizerEid = async (
  payload: AuthorizerCaptureEidPayload,
): Promise<VerifyEidResponse> =>
  postJson<VerifyEidResponse, AuthorizerCaptureEidPayload>(
    AUTHORIZER_CAPTURE_EID_ENDPOINT,
    payload,
  );

/** Issues a fresh one-time code for the application. */
export const sendOtp = async (applicationReferenceNumber: string): Promise<SendOtpResponse> =>
  postJson<SendOtpResponse, SendOtpPayload>(SEND_OTP_ENDPOINT, {
    application_reference_number: applicationReferenceNumber,
  });

/**
 * Builds the capture-financial-details body. Exactly one detail object is sent,
 * decided by the employment status; the rest of the form is left out.
 */
export const buildCaptureFinancialDetailsPayload = (
  values: FinancialDetailsForm,
  status: EmploymentStatusCode,
  documents: UploadedFinancialDocument[],
): CaptureFinancialDetailsPayload => {
  const base = { employment_status: status, documents };

  if (status === 'SALARIED') {
    return {
      ...base,
      salaried_details: {
        company_name: values.companyName.trim(),
        iban: values.iban.replace(/\s/g, '').toUpperCase(),
        monthly_income: Number(values.monthlyIncome),
      },
    };
  }

  if (status === 'SELF_EMPLOYED') {
    return {
      ...base,
      self_employed_details: {
        license_number: values.licenseNumber.trim(),
        legal_business_name: values.legalBusinessName.trim(),
      },
    };
  }

  return {
    ...base,
    sponsor_details: {
      sponsor_name: values.sponsorName.trim(),
      sponsor_date_of_birth: values.sponsorDateOfBirth,
      sponsor_emirates_id_number: values.sponsorEmiratesIdNumber,
      sponsor_country_of_birth: values.sponsorCountryOfBirth,
    },
  };
};

/** Persists the financial details, after every document has been uploaded. */
export const captureFinancialDetails = async (
  payload: CaptureFinancialDetailsPayload,
): Promise<CaptureFinancialDetailsResponse> =>
  postJson<CaptureFinancialDetailsResponse, CaptureFinancialDetailsPayload>(
    CAPTURE_FINANCIAL_DETAILS_ENDPOINT,
    payload,
  );

/**
 * Builds the capture-additional-details body from the FATCA answers.
 *
 * A branch that was never shown sends an empty value rather than whatever was
 * typed before the answer changed, so the payload matches what is on screen.
 */
export const buildCaptureAdditionalDetailsPayload = (
  values: AdditionalDetailsForm,
): CaptureAdditionalDetailsPayload => {
  const isUsPerson = values.usPerson === 'Y';
  const isOtherTaxResident = values.otherTaxResidency === 'Y';
  const hasOtherCountryTin = isOtherTaxResident && values.otherCountryTin === 'Y';
  const hasNoOtherCountryTin = isOtherTaxResident && values.otherCountryTin === 'N';

  return {
    us_person_flag: isUsPerson ? 'Y' : 'N',
    us_tin_number: isUsPerson ? values.tinNumber.trim() : '',
    tax_residency_country_flag: isOtherTaxResident ? 'Y' : 'N',
    tax_residency_country_name: isOtherTaxResident ? values.taxCountry : '',
    other_country_tin_number_flag: hasOtherCountryTin ? 'Y' : 'N',
    other_country_tin_number: hasOtherCountryTin ? values.otherCountryTinNumber.trim() : '',
    reason_for_no_tin: hasNoOtherCountryTin ? values.reasonForNoTin.trim() : '',
  };
};

/** Persists the FATCA answers. */
export const captureAdditionalDetails = async (
  values: AdditionalDetailsForm,
): Promise<CaptureAdditionalDetailsResponse> =>
  postJson<CaptureAdditionalDetailsResponse, CaptureAdditionalDetailsPayload>(
    CAPTURE_ADDITIONAL_DETAILS_ENDPOINT,
    buildCaptureAdditionalDetailsPayload(values),
  );

/** Builds the capture-card-details body. */
export const buildCaptureCardDetailsPayload = (
  values: CardDetailsForm,
): CaptureCardDetailsPayload => ({
  embossed_name: values.embossedName.trim(),
  city: values.city.trim(),
  emirate: values.emirate,
  // The service takes the short code, `EN` or `AR` - the same value the chips
  // carry - not the language spelled out.
  communication_language: values.language,
  address_line_1: values.addressLine1.trim(),
  address_line_2: values.addressLine2.trim(),
  address_line_3: values.addressLine3.trim(),
  address_line_4: values.addressLine4.trim(),
});

/** The corporate journey's own card details body. */
export const buildCaptureCorporateCardDetailsPayload = (
  values: CardDetailsForm,
): CaptureCorporateCardDetailsPayload => ({
  embossed_name: values.embossedName.trim(),
  company_embossed_name: values.companyEmbossedName.trim(),
  preferred_language: values.language,
  address_line_1: values.addressLine1.trim(),
  address_line_2: values.addressLine2.trim(),
  address_line_3: values.addressLine3.trim(),
  address_line_4: values.addressLine4.trim(),
  city: values.city.trim(),
  emirate: values.emirate,
});

/**
 * Persists the card and address details. One screen, two contracts: the
 * corporate journey has its own endpoint and body, so the journey decides
 * which is sent rather than the screen.
 */
export const captureCardDetails = async (
  values: CardDetailsForm,
): Promise<CaptureCardDetailsResponse> =>
  isCorporateJourney()
    ? postJson<CaptureCardDetailsResponse, CaptureCorporateCardDetailsPayload>(
        CAPTURE_CORPORATE_CARD_DETAILS_ENDPOINT,
        buildCaptureCorporateCardDetailsPayload(values),
      )
    : postJson<CaptureCardDetailsResponse, CaptureCardDetailsPayload>(
        CAPTURE_CARD_DETAILS_ENDPOINT,
        buildCaptureCardDetailsPayload(values),
      );

/**
 * Reads back everything captured so far, for the review screen. Authenticated:
 * the token added by the shared headers identifies the application.
 */
export const fetchCorporateReview = async (): Promise<CorporateReviewResponse> =>
  getJson<CorporateReviewResponse>(CORPORATE_REVIEW_ENDPOINT);

/** Authoriser journey: the same read-back, as the authoriser is shown it. */
export const fetchAuthorizerReview = async (): Promise<AuthorizerReviewResponse> =>
  getJson<AuthorizerReviewResponse>(AUTHORIZER_REVIEW_ENDPOINT);

/** The authoriser confirms the review; the last call of their journey. */
export const confirmAuthorizer = async (): Promise<AuthorizerConfirmResponse> =>
  postEmpty<AuthorizerConfirmResponse>(AUTHORIZER_CONFIRM_ENDPOINT);

/** The individual journey's read-back, one entry per screen of the journey. */
export const fetchApplicationReview = async (): Promise<ApplicationReviewResponse> =>
  getJson<ApplicationReviewResponse>(REVIEW_ENDPOINT);

/**
 * Reads back the Emirates ID details already captured. Authenticated: the token
 * added by the shared headers identifies the application, so this is only
 * useful once the OTP has been accepted.
 */
export const fetchVerificationDetails = async (): Promise<VerificationResponse> =>
  getJson<VerificationResponse>(VERIFICATION_ENDPOINT);

/**
 * Authoriser journey: reads back the authoriser's own Emirates ID. The details
 * are taken whether or not they come inside the usual `status` / `data`
 * envelope.
 */
export const fetchAuthorizerVerification = async (): Promise<AuthorizerVerificationResponse> => {
  const body = await getJson<AuthorizerVerificationResponse | AuthorizerVerificationData>(
    AUTHORIZER_VERIFICATION_ENDPOINT,
  );

  return 'status' in body || 'data' in body
    ? (body as AuthorizerVerificationResponse)
    : { status: 'SUCCESS', data: body };
};

/**
 * Reads back the financial details already captured, for whichever employment
 * status was chosen. Authenticated: the token added by the shared headers
 * identifies the application.
 */
export const fetchFinancialDetails = async (): Promise<FinancialDetailsResponse> =>
  getJson<FinancialDetailsResponse>(FINANCIAL_DETAILS_ENDPOINT);

/** Reads back the FATCA answers already captured. Authenticated. */
export const fetchAdditionalDetails = async (): Promise<AdditionalDetailsResponse> =>
  getJson<AdditionalDetailsResponse>(ADDITIONAL_DETAILS_ENDPOINT);

/**
 * Reads back the company details already captured, on the corporate journey.
 * Authenticated. The service is still being built, so the shape is assumed.
 */
export const fetchCompanyDetails = async (): Promise<CompanyDetailsResponse> =>
  getJson<CompanyDetailsResponse>(COMPANY_DETAILS_ENDPOINT);

/**
 * Builds the capture-company-details body. The telephone number is sent in
 * E.164, the same way the applicant's mobile number is.
 */
export const buildCaptureCompanyDetailsPayload = (
  values: CompanyDetailsForm,
  documents: UploadedCompanyDocument[],
): CaptureCompanyDetailsPayload => ({
  company_name_arabic: values.companyNameArabic.trim(),
  company_name_english: values.companyNameEnglish.trim(),
  trade_license_number: values.tradeLicenseNumber.trim(),
  trade_license_issue_date: values.issueDate,
  trade_license_expiry_date: values.expiryDate,
  company_telephone_number: toInternationalMobileNumber(values.telephoneNumber),
  documents,
});

/** Persists the company details, after the trade license has been uploaded. */
export const captureCompanyDetails = async (
  payload: CaptureCompanyDetailsPayload,
): Promise<CaptureCompanyDetailsResponse> =>
  postJson<CaptureCompanyDetailsResponse, CaptureCompanyDetailsPayload>(
    CAPTURE_COMPANY_DETAILS_ENDPOINT,
    payload,
  );

/**
 * Reads back the company business information already captured, on the
 * corporate journey. The service is still being built, so the shape is assumed.
 */
export const fetchCompanyBusinessInformation =
  async (): Promise<CompanyBusinessInformationResponse> =>
    getJson<CompanyBusinessInformationResponse>(COMPANY_BUSINESS_INFORMATION_ENDPOINT);

/**
 * The service requires `holding_entities`, but the screen no longer asks for
 * the related entities, so this fixed value is sent in their place.
 */
export const DEFAULT_HOLDING_ENTITIES: readonly string[] = ['N/A'];

/**
 * Builds the capture-company-business body. Rows the applicant never
 * started are left out, and the sector and countries are only sent when the
 * company is part of a holding company. The related entities are not asked
 * for, so `DEFAULT_HOLDING_ENTITIES` is always sent.
 */
export const buildCaptureCompanyBusinessInformationPayload = (
  values: CompanyBusinessInformationForm,
): CaptureCompanyBusinessInformationPayload => {
  const isHolding = values.isHoldingCompany === 'Y';

  return {
    holding_company_flag: isHolding ? ('Y' as const) : ('N' as const),
    holding_entities: [...DEFAULT_HOLDING_ENTITIES],
    industrial_sector: isHolding ? values.industrialSector.trim() : '',
    country_codes: isHolding ? [...values.countriesOfOperation] : [],
    shareholders: values.shareholders
      .filter((shareholder) => !isEmptyShareholder(shareholder))
      .map((shareholder) => ({
        name: shareholder.name.trim(),
        nationality_code: shareholder.nationality,
        date_of_birth: shareholder.dateOfBirth,
        shareholding_percentage: Number(shareholder.shareholdingPercentage),
        is_approving_signatory: shareholder.isSignatory === 'Y' ? ('Y' as const) : ('N' as const),
      })),
  };
};

/** Persists the company business information. */
export const captureCompanyBusinessInformation = async (
  payload: CaptureCompanyBusinessInformationPayload,
): Promise<CaptureCompanyBusinessInformationResponse> =>
  postJson<CaptureCompanyBusinessInformationResponse, CaptureCompanyBusinessInformationPayload>(
    CAPTURE_COMPANY_BUSINESS_INFORMATION_ENDPOINT,
    payload,
  );

/**
 * The corporate read-back under the individual one's names, so one screen and
 * one mapping serve both journeys.
 */
const fromCorporateCardDetails = ({
  data,
  ...envelope
}: CorporateCardDetailsResponse): CardDetailsResponse => ({
  ...envelope,
  ...(data
    ? {
        data: {
          embossed_name: data.embossed_name ?? '',
          company_embossed_name: data.company_embossed_name ?? '',
          communication_language: data.preferred_language ?? '',
          address_line_1: data.address_line_1 ?? '',
          address_line_2: data.address_line_2 ?? '',
          address_line_3: data.address_line_3 ?? '',
          address_line_4: data.address_line_4 ?? '',
          city: data.city ?? '',
          emirate: data.emirate ?? '',
        },
      }
    : {}),
});

/**
 * Reads back the card and address details already captured. Authenticated.
 * Like the capture call, the corporate journey has its own endpoint and names.
 */
export const fetchCardDetails = async (): Promise<CardDetailsResponse> =>
  isCorporateJourney()
    ? fromCorporateCardDetails(
        await getJson<CorporateCardDetailsResponse>(CORPORATE_CARD_DETAILS_ENDPOINT),
      )
    : getJson<CardDetailsResponse>(CARD_DETAILS_ENDPOINT);

/**
 * Fetches the current version of the cardholder declaration and its clauses.
 * Authenticated: the token added by the shared headers identifies the application.
 */
export const fetchDeclarationVersion = async (): Promise<DeclarationVersionResponse> =>
  getJson<DeclarationVersionResponse>(DECLARATION_VERSION_ENDPOINT);

/**
 * Builds the capture-declaration body. Each flag reads the checkbox of the
 * same `clause_key`; a statement that is missing or unticked is sent as false.
 */
export const buildCaptureDeclarationPayload = (
  agreed: Readonly<Record<string, boolean>>,
  declarationVersionId: number,
): CaptureDeclarationPayload => ({
  clauses: {
    terms_and_conditions: agreed.terms_and_conditions === true,
    terms_variation: agreed.terms_variation === true,
    privacy_statement: agreed.privacy_statement === true,
    personal_data_consent: agreed.personal_data_consent === true,
    confidential_info_disclosure: agreed.confidential_info_disclosure === true,
    key_facts_statement: agreed.key_facts_statement === true,
    fees_and_charges: agreed.fees_and_charges === true,
  },
  declaration_version_id: declarationVersionId,
});

/**
 * Records the declaration, which submits the application. The body is the
 * same for both journeys; the corporate one posts it to its own endpoint.
 */
export const captureDeclaration = async (
  payload: CaptureDeclarationPayload,
): Promise<CaptureDeclarationResponse> =>
  postJson<CaptureDeclarationResponse, CaptureDeclarationPayload>(
    isCorporateJourney() ? SUBMIT_CORPORATE_ENDPOINT : CAPTURE_DECLARATION_ENDPOINT,
    payload,
  );

/**
 * A fresh, single-use UAEKYC journey token for the SDK, valid for 10 minutes.
 * No body: the service finds the application from the bearer token, and turns
 * the call down once the attempt limit is reached.
 */
export const startFaceVerification = async (): Promise<StartFaceVerificationResponse> =>
  postEmpty<StartFaceVerificationResponse>(FACE_VERIFICATION_START_ENDPOINT);