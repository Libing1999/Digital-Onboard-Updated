/**
 * What the service returns in place of `message` when a call fails, e.g.
 * `{ "code": "INTERNAL_ERROR", "message": "Something went wrong..." }`.
 */
export interface OnboardingResponseError {
  code: string;
  message: string;
}

import type {
  EmploymentStatusCode,
  FinancialDocumentTypeCode,
} from './financialDetails';

/**
 * Response of `GET /onboarding/v1/captcha`. The image is a `data:` URI, so it
 * goes straight into an `<img src>`; the id travels with the answer on the
 * start call, and a puzzle is good for one attempt only.
 */
export interface CaptchaResponse {
  transaction_id?: string;
  status: 'SUCCESS' | 'FAILED';
  /** Sent on a success. A failure carries `error` instead. */
  message?: string;
  /** Sent on a failure, in place of `message`. */
  error?: OnboardingResponseError;
  captcha_id?: string;
  /** `data:image/png;base64,...`. */
  image?: string;
  timestamp?: string;
}

/* --- Journey start, OTP and completion ---
 *
 * The journey is held in the service's cache until `complete` writes the
 * application, so these four calls are keyed by `journey_id`: there is no
 * application reference number to quote until the last of them answers.
 */

/** What the four journey calls share. No application exists yet, so no transaction id. */
export interface JourneyResponseEnvelope {
  status: 'SUCCESS' | 'FAILED';
  request_id?: string;
  /** Sent on a success. A failure carries `error` instead. */
  message?: string;
  /** Sent on a failure, in place of `message`. */
  error?: OnboardingResponseError;
  journey_id?: string;
  /** The application this journey belongs to, when the service sends it; `send-otp` quotes it. */
  application_reference_number?: string;
  /** The step the service wants next, e.g. `EMAIL_OTP_REQUIRED`. */
  next_action?: string;
  timestamp?: string;
}

/** Body of `POST /onboarding/v1/applications/start`. */
export interface StartApplicationPayload {
  product_code: string;
  request_mode_code: string;
  email_id: string;
  /** E.164, e.g. `+971501234567`. */
  mobile_number: string;
  /** Empty while the CAPTCHA is optional. */
  captcha_id: string;
  captcha_answer: string;
}

/** Response of the start call; the email code has been sent by the time it answers. */
export type StartApplicationResponse = JourneyResponseEnvelope;

/** Body of both OTP calls. */
export interface VerifyJourneyOtpPayload {
  journey_id: string;
  otp: string;
}

/**
 * Response of `POST /onboarding/v1/applications/verify-email-otp`. The same
 * call sends the mobile code, so nothing has to ask for it separately.
 */
export interface VerifyEmailOtpResponse extends JourneyResponseEnvelope {
  /** Where that code went, e.g. `+9715****4567`. */
  masked_mobile_number?: string;
}

/** Response of `POST /onboarding/v1/applications/verify-mobile-otp`. */
export type VerifyMobileOtpResponse = JourneyResponseEnvelope;

/** Body of `POST /onboarding/v1/applications/capture-personal-info`. */
export interface CompleteApplicationPayload {
  journey_id: string;
  product_code: string;
  request_mode_code: string;
  /** E.164, as the start call sent it. */
  mobile_number: string;
  email_id: string;
  personal_information: {
    /** The salutation chosen on Personal Information, as the lookup codes it. */
    title: string;
    first_name: string;
    last_name: string;
  };
}

/**
 * Response of the complete call - the only one that writes to the database. It
 * carries the access token the rest of the journey is authorised with.
 */
export interface CompleteApplicationResponse extends JourneyResponseEnvelope {
  application_reference_number?: string;
  access_token?: string;
  token_type?: string;
  /** Lifetime of the token, in seconds. */
  expires_in?: number;
  application_status?: string;
  /** Stage the new application starts at, e.g. `PERSONAL_INFO`. */
  application_stage?: string;
  /** Corporate journey: the step finished, which decides where a resume rejoins. */
  corporate_journey_step?: string;
}

/** Body of `POST /onboarding/v1/resume`. */
export interface ResumeApplicationPayload {
  token: string;
}

/**
 * Response of `POST /onboarding/v1/resume`, the link emailed to an
 * applicant who left part-way. `application_stage` is the step they finished,
 * which decides where they rejoin the journey.
 */
export interface ResumeApplicationResponse {
  transaction_id: string;
  status: 'SUCCESS' | 'FAILED';
  message?: string;
  error?: OnboardingResponseError;
  application_reference_number: string;
  masked_mobile_number: string;
  application_stage: string;
  /** Corporate journey: the step finished, e.g. `COMPANY_DETAILS`. */
  corporate_journey_step?: string;
  /**
   * Sent when the link was the authorised signatory's: the step they finished,
   * e.g. `VERIFICATION` once their EID Details are saved.
   */
  authorizer_journey_step?: string;
  /** Sent with an authoriser's link. */
  authorizer_id?: number;
  /** Sent with an authoriser's link; their start and complete calls quote it. */
  application_id?: number;
  timestamp: string;
}

/**
 * Body of `POST /onboarding/v1/authorizer/consume-link`: the two values from
 * the link emailed to a corporate application's authorised signatory.
 */
export interface ConsumeAuthorizerLinkPayload {
  token: string;
  application_reference_number: string;
}

/** Response of the consume-link call. */
export interface ConsumeAuthorizerLinkResponse extends OnboardingResponseEnvelope {
  application_reference_number?: string;
  /** The application's id, which the authoriser's start and complete calls send. */
  application_id?: number;
  /** The journey the authoriser's start and complete calls send. */
  journey_id?: string;
  /** The step the authoriser finished, e.g. `COMPANY_DETAILS`; decides where they rejoin. */
  authorizer_journey_step?: string;
}

/** Body of `POST /onboarding/v1/authorizer/start`, from the authoriser's first screen. */
export interface AuthorizerStartPayload {
  /** From the consume-link response. */
  journey_id: string;
  application_id: number;
  /** Whether the authoriser goes ahead with the card request. */
  proceed_with_approval: 'Y' | 'N';
  title: string;
  full_name: string;
  /** E.164, e.g. `+971501234567`. */
  mobile_number: string;
  captcha_id: string;
  captcha_answer: string;
}

/** Response of the authoriser's start call; like the applicant's, it opens a journey. */
export type AuthorizerStartResponse = JourneyResponseEnvelope;

/** Body of `POST /onboarding/v1/authorizer/capture-personal-info`, once the mobile code is accepted. */
export interface AuthorizerCompletePayload {
  journey_id: string;
  application_id: number;
  proceed_with_approval: 'Y' | 'N';
  title: string;
  full_name: string;
  /** E.164, as the start call sent it. */
  mobile_number: string;
}

/**
 * Response of the authoriser's complete call. Like the applicant's, it carries
 * the access token the rest of the journey is authorised with.
 */
export interface AuthorizerCompleteResponse extends CompleteApplicationResponse {
  authorizer_id?: number;
  /** e.g. `PROFILE_CAPTURED`. */
  authorizer_status?: string;
  /** The step the authoriser finished, when the service sends it. */
  authorizer_journey_step?: string;
}

/** Body of `POST /onboarding/v1/send-otp`. */
export interface SendOtpPayload {
  application_reference_number: string;
}

/** Response of `POST /onboarding/v1/send-otp`. */
export interface SendOtpResponse extends OnboardingResponseEnvelope {
  /** Fresh validity window for the code just sent. */
  otp_expiry_seconds: number;
}

/** Body of `POST /onboarding/v1/verify-otp`. */
export interface VerifyOtpPayload {
  application_reference_number: string;
  otp: string;
}

/** Response of `POST /onboarding/v1/verify-otp`. */
export interface VerifyOtpResponse {
  transaction_id: string;
  status: 'SUCCESS' | 'FAILED';
  /** Sent on a success. A failure carries `error` instead. */
  message?: string;
  /** Sent on a failure, in place of `message`. */
  error?: OnboardingResponseError;
  application_reference_number: string;
  application_stage: string;
  /** Corporate journey: the step finished, e.g. `COMPANY_DETAILS`. */
  corporate_journey_step?: string;
  /**
   * Sent when the code was the authorised signatory's: the step they finished,
   * e.g. `VERIFICATION` once their EID Details are saved. Its presence marks
   * the resumed journey as the authoriser's.
   */
  authorizer_journey_step?: string;
  access_token: string;
  token_type: string;
  expires_in: number;
  timestamp: string;
}

/** One document reference in the `documents` array of the verify-eid request/response. */
/** Envelope every onboarding response shares. */
interface OnboardingResponseEnvelope {
  transaction_id: string;
  status: 'SUCCESS' | 'FAILED';
  /** Sent on a success. A failure carries `error` instead. */
  message?: string;
  /** Sent on a failure, in place of `message`. */
  error?: OnboardingResponseError;
  request_id: string;
  timestamp: string;
}

/** Body of `POST /onboarding/v1/applications/eid-dedupe-check`. */
export interface EidDedupePayload {
  emirates_id_number: string;
}

/** Response of the dedupe check; `card_id` feeds the capture call. */
export interface EidDedupeResponse extends OnboardingResponseEnvelope {
  dedupe_result: string;
  card_id: string;
}

/** Document kinds accepted by the upload endpoint. */
export type EidDocumentTypeCode = 'EID_FRONT' | 'EID_BACK';

/** The same two sides as `POST /authorizer/capture-eid` names them. */
export type AuthorizerEidDocumentTypeCode = `AUTHORIZER_${EidDocumentTypeCode}`;

/**
 * The corporate journey's company paperwork. The service is still being built,
 * so these codes are assumed from the screen and have to be checked against the
 * contract once it exists.
 */
export type CompanyDocumentTypeCode =
  | 'NOC_CERTIFICATE'
  | 'ADDRESS_PROOF'
  | 'SIGNATORY_AUTHORITY'
  | 'MOA'
  | 'BUSINESS_BANK_STATEMENT'
  | 'COI'
  | 'OTHER_COMPANY_DOCUMENT'
  /** The signed OECD CRS / U.S. FATCA self-certification. */
  | 'FATCA_FORM';

/** Every document kind the upload endpoint accepts, across all steps. */
export type DocumentTypeCode =
  | EidDocumentTypeCode
  | AuthorizerEidDocumentTypeCode
  | FinancialDocumentTypeCode
  | CompanyDocumentTypeCode;

/** Response of `POST /onboarding/v1/applications/documents`. */
export interface UploadDocumentResponse extends OnboardingResponseEnvelope {
  document_id: string;
  document_type_code: DocumentTypeCode;
}

/**
 * What an upload hands to the capture step for one file. The code is a type
 * parameter so each step keeps its own narrow set.
 */
export interface UploadedDocument<TCode extends DocumentTypeCode = DocumentTypeCode> {
  document_type_code: TCode;
  document_id: string;
  document_name: string;
  file_content_type: string;
  file_size_kb: number;
}

export type UploadedEidDocument = UploadedDocument<EidDocumentTypeCode>;
export type UploadedAuthorizerEidDocument = UploadedDocument<AuthorizerEidDocumentTypeCode>;
export type UploadedFinancialDocument = UploadedDocument<FinancialDocumentTypeCode>;
/** The corporate journey's trade license and company paperwork. */
export type UploadedCompanyDocument = UploadedDocument<'TRADE_LICENSE' | CompanyDocumentTypeCode>;

export interface EidDocumentRef {
  /** `EID_FRONT` or `EID_BACK` — matches the spec's `document_type_code`. */
  document_type_code: 'EID_FRONT' | 'EID_BACK';
  /** ID produced by the prior upload call. */
  document_id: string;
  document_name: string;
  file_content_type: string;
  file_size_kb: number;
}

/**
 * Flat JSON body of `POST /onboarding/v1/applications/verify-eid`.
 * Field names match the API spec, NOT the DB column names.
 */
export interface VerifyEidPayload {
  id_type: 'EID';
  emirates_id_number: string;
  /** MML dedupe `proxy_card_id`, obtained in a prior dedupe step. */
  card_id: string;
  first_name: string;
  last_name: string;
  /** Single Arabic string — the spec does not split first/last. */
  applicant_name_arabic: string;
  /** ISO `yyyy-MM-dd`. */
  date_of_birth: string;
  /** ISO `yyyy-MM-dd`. */
  expiry_date: string;
  occupation: string;
  /** ISO-3166 alpha-3, e.g. `KAZ`. Optional per spec. */
  country_of_birth: string;
  alias_name: string;
  /** `M`, `F` or `O`. */
  gender: string;
  place_of_residence: string;
  dual_nationality_flag: 'Y' | 'N';
  /** ISO-3166 alpha-3 codes, only when `dual_nationality_flag` is `Y`. */
  dual_nationality_countries: string[];
  /** Exactly two entries: one `EID_FRONT` and one `EID_BACK`. */
  documents: UploadedEidDocument[];
}

/** Response of `POST /onboarding/v1/applications/verify-eid`. */
/**
 * Body of `POST /onboarding/v1/authorizer/capture-eid`: the authoriser's own
 * Emirates ID, from the same screen as the applicant's. Unlike the applicant's
 * capture it carries the names whole and no card id, so no dedupe check runs.
 */
export interface AuthorizerCaptureEidPayload {
  emirates_id_number: string;
  /** ISO `yyyy-MM-dd`. */
  identity_expiry_date: string;
  name_english: string;
  name_arabic: string;
  /** ISO `yyyy-MM-dd`. */
  date_of_birth: string;
  /** ISO-3166 alpha-3, from the nationality lookup. */
  country_of_birth: string;
  occupation: string;
  alias_name: string;
  /** `M`, `F` or `O`. */
  gender: string;
  place_of_residence: string;
  dual_nationality_flag: 'Y' | 'N';
  dual_nationality_countries: string[];
  documents: UploadedAuthorizerEidDocument[];
}

export interface VerifyEidResponse {
  status: 'SUCCESS' | 'FAILED';
  transaction_id: string;
  /** Correlation id returned by the service. */
  request_id?: string;
  application_reference_number: string;
  application_stage: string;
  message: string;
  timestamp: string;
  /** Not in the spec but may be returned by the backend. */
  identity_documents_verified?: 'Y' | 'N';
  /** Not in the spec but may be returned by the backend. */
  card_id?: string | null;
  /** Not in the spec but may be returned by the backend. */
  application_stage_id?: number;
  /** Not in the spec but may be returned by the backend. */
  documents?: (EidDocumentRef & { upload_status: string })[];
}

/** `salaried_details` of the capture-financial-details body. */
export interface SalariedDetailsPayload {
  company_name: string;
  iban: string;
  /** Whole dirhams, sent as a number rather than a string. */
  monthly_income: number;
}

/** `self_employed_details` of the capture-financial-details body. */
export interface SelfEmployedDetailsPayload {
  license_number: string;
  legal_business_name: string;
}

/** `sponsor_details` of the capture-financial-details body. */
export interface SponsorDetailsPayload {
  sponsor_name: string;
  /** ISO `yyyy-MM-dd`. */
  sponsor_date_of_birth: string;
  sponsor_emirates_id_number: string;
  /** ISO-3166 alpha-3, e.g. `IND`. */
  sponsor_country_of_birth: string;
}

/**
 * Body of `POST /onboarding/v1/applications/capture-financial-details`.
 * Exactly one of the three detail objects is sent, matching `employment_status`.
 */
export interface CaptureFinancialDetailsPayload {
  employment_status: EmploymentStatusCode;
  salaried_details?: SalariedDetailsPayload;
  self_employed_details?: SelfEmployedDetailsPayload;
  sponsor_details?: SponsorDetailsPayload;
  documents: UploadedFinancialDocument[];
}

/** Response of the capture-financial-details call. */
export interface CaptureFinancialDetailsResponse extends OnboardingResponseEnvelope {
  application_reference_number?: string;
  application_stage?: string;
}

/** Body of `POST /onboarding/v1/applications/capture-additional-details`. */
export interface CaptureAdditionalDetailsPayload {
  us_person_flag: 'Y' | 'N';
  us_tin_number: string;
  tax_residency_country_flag: 'Y' | 'N';
  tax_residency_country_name: string;
  other_country_tin_number_flag: 'Y' | 'N';
  other_country_tin_number: string;
  /** Filled only when `other_country_tin_number_flag` is `N`; '' otherwise. */
  reason_for_no_tin: string;
}

/** Response of the capture-additional-details call. */
export interface CaptureAdditionalDetailsResponse extends OnboardingResponseEnvelope {
  application_reference_number?: string;
  application_stage?: string;
}

/** Body of `POST /onboarding/v1/applications/capture-card-details`. */
export interface CaptureCardDetailsPayload {
  embossed_name: string;
  city: string;
  emirate: string;
  /** Short code, `EN` or `AR`. */
  communication_language: string;
  address_line_1: string;
  address_line_2: string;
  /** Optional lines; '' when left blank. */
  address_line_3: string;
  address_line_4: string;
}

/**
 * Body of `POST /onboarding/v1/applications/capture-corporate-card-details`.
 *
 * The corporate call is its own contract, not the individual one with a field
 * added: it carries the company's embossing name, and it spells the language
 * and the address lines differently.
 */
export interface CaptureCorporateCardDetailsPayload {
  embossed_name: string;
  company_embossed_name: string;
  /** `EN` or `AR`. */
  preferred_language: string;
  address_line_1: string;
  address_line_2: string;
  address_line_3: string;
  address_line_4: string;
  city: string;
  emirate: string;
}

/** Response of the capture-card-details call. */
export interface CaptureCardDetailsResponse extends OnboardingResponseEnvelope {
  application_reference_number?: string;
  application_stage?: string;
}

/* --- Application review (read-back before submission) --- */

/** The `personal_information` section of the review response. */
export interface ReviewPersonalInformationData {
  product_code?: string;
  /** Shown as "Card Category" on the corporate review. */
  product_category?: string;
  application_reference_number?: string;
  application_status?: string;
  application_stage?: string;
  mobile_number_masked?: string;
  email_masked?: string;
  personal_information?: {
    title?: string;
    first_name?: string;
    last_name?: string;
    gender?: string;
    place_of_birth?: string;
    nationality?: string;
    dual_nationality_flag?: string;
    dual_nationality_countries?: string[];
  };
  place_of_residence?: string;
}

/**
 * What the service holds for the Emirates ID step. Returned both as a section
 * of the review read-back and on its own by `GET /applications/verification`.
 *
 * The Emirates ID number comes back masked, so it can identify the card but
 * cannot be posted back as a field value.
 */
/** One uploaded document as the verification read-back returns it. */
export interface VerificationDocument {
  document_id?: string;
  document_name?: string;
  document_type_code?: string;
  /** The file itself, so the screen can show what was uploaded. */
  file_base64?: string;
  file_content_type?: string;
  file_size_kb?: number;
}

export interface VerificationSnapshot {
  id_type?: string;
  emirates_id_number_masked?: string;
  first_name?: string;
  last_name?: string;
  applicant_name_arabic?: string;
  date_of_birth?: string;
  expiry_date?: string;
  occupation?: string;
  country_of_birth?: string;
  alias_name?: string;
  /** `M`, `F` or `O`. */
  gender?: string;
  /** `Y` or `N`. */
  dual_nationality_flag?: string;
  /** ISO 3166-1 alpha-3 codes; only present when `dual_nationality_flag` is `Y`. */
  dual_nationality_countries?: string[];
  place_of_residence?: string;
  identity_documents_verified?: string;
  /** The Emirates ID front and back, returned with their contents. */
  documents?: VerificationDocument[];
}

/** The `financial_details` section; one detail block per employment status. */
export interface ReviewFinancialDetailsData {
  employment_status?: string;
  salaried_details?: {
    company_name?: string;
    iban_masked?: string;
    monthly_income?: number;
  };
  self_employed_details?: {
    license_number?: string;
    legal_business_name?: string;
  };
  sponsor_details?: {
    sponsor_name?: string;
    sponsor_date_of_birth?: string;
    sponsor_emirates_id_number_masked?: string;
    sponsor_emirates_id_number?: string;
    sponsor_country_of_birth?: string;
  };
  /**
   * The documents of whichever status was chosen, returned with their
   * contents so the upload fields can show what the service holds.
   */
  documents?: VerificationDocument[];
}

/** The `additional_details` (FATCA) section of the review response. */
export interface ReviewAdditionalDetailsData {
  us_person_flag?: string;
  us_tin_number?: string;
  tax_residency_country_flag?: string;
  tax_residency_country_name?: string;
  other_country_tin_number_flag?: string;
  other_country_tin_number?: string;
  reason_for_no_tin?: string;
}

/** The `card_details` section of the review response. */
export interface ReviewCardDetailsData {
  embossed_name?: string;
  company_embossed_name?: string;
  communication_language?: string;
  address_line_1?: string;
  address_line_2?: string;
  address_line_3?: string;
  address_line_4?: string;
  city?: string;
  emirate?: string;
}

/**
 * One entry of the review response's `data` array. `screen` names which step it
 * came from; the shape of `data` follows from that.
 */
export interface ReviewSection {
  screen: string;
  data: Record<string, unknown>;
}

/** Response of `GET /onboarding/v1/applications/review`. */
export interface ApplicationReviewResponse extends OnboardingResponseEnvelope {
  data?: ReviewSection[];
}

/* --- Corporate review ---
 *
 * The corporate journey has a read-back of its own: one flat object, rather
 * than the individual journey's list of per-screen sections.
 */

/** One entity the company is held by. */
export interface CorporateReviewHoldingEntity {
  /** The service's own ordering, lowest first. */
  display_order?: number;
  entity_name?: string;
}

/** One country the company operates in. */
export interface CorporateReviewCountry {
  country_code?: string;
  country_name?: string;
}

/** One row of the shareholder table. */
export interface CorporateReviewShareholder {
  display_order?: number;
  name?: string;
  /** ISO-3166 alpha-3. */
  nationality_code?: string;
  /** Already spelled out by the service, so no lookup is needed. */
  nationality_name?: string;
  date_of_birth?: string;
  shareholding_percentage?: number | string;
  /** `Y` or `N`. */
  is_approving_signatory?: string;
}

/** One document already held against the application. */
export interface CorporateReviewDocument {
  document_id?: string;
  document_name?: string;
  document_type_code?: string;
  document_type_name?: string;
  file_content_type?: string;
  file_size_kb?: number;
}

/** Response of `GET /onboarding/v1/applications/corporate-review`. */
export interface CorporateReviewResponse {
  transaction_id?: string;
  status: 'SUCCESS' | 'FAILED';
  /** Sent on a success. A failure carries `error` instead. */
  message?: string;
  /** Sent on a failure, in place of `message`. */
  error?: OnboardingResponseError;
  request_id?: string;
  application_reference_number?: string;
  application_status_code?: string;
  application_stage_code?: string;
  /** The step the corporate journey has reached, e.g. `CARD_DETAILS`. */
  corporate_journey_step?: string;
  basic_details?: {
    email_id?: string;
    full_name?: string;
    mobile_number?: string;
    /** Sent on the authoriser's review, e.g. `Miss`. */
    title?: string;
  };
  product?: {
    product_code?: string;
    product_name?: string;
  };
  applicant?: {
    alias_name?: string;
    country_of_birth?: string;
    date_of_birth?: string;
    dual_nationality_countries?: string[];
    dual_nationality_flag?: string;
    emirates_id_number?: string;
    first_name?: string;
    full_name_arabic?: string;
    full_name_english?: string;
    /** `M`, `F` or `O`. */
    gender?: string;
    identity_expiry_date?: string;
    last_name?: string;
    occupation?: string;
    place_of_residence?: string;
  };
  company?: {
    /** `Y` or `N`. */
    applicant_is_authorised_signatory?: string;
    company_name_arabic?: string;
    company_name_english?: string;
    company_telephone?: string;
    funding_iban?: string;
    /** `Y` or `N`. */
    holding_company_flag?: string;
    industrial_sector?: string;
    trade_license_expiry_date?: string;
    trade_license_issue_date?: string;
    trade_license_number?: string;
  };
  holding_entities?: CorporateReviewHoldingEntity[];
  operating_countries?: CorporateReviewCountry[];
  shareholders?: CorporateReviewShareholder[];
  card_and_address?: {
    applicant_embossed_name?: string;
    company_embossed_name?: string;
    /** `EN` or `AR`. */
    preferred_language?: string;
    address_line1?: string;
    address_line2?: string;
    address_line3?: string;
    address_line4?: string;
    city?: string;
    emirate?: string;
  };
  company_documents?: CorporateReviewDocument[];
  timestamp?: string;
}

/**
 * Response of `GET /onboarding/v1/authorizer/review`: the corporate read-back,
 * without the applicant's Emirates ID, plus the signatory who was nominated.
 */
export interface AuthorizerReviewResponse extends CorporateReviewResponse {
  nominated_signatory?: {
    /** e.g. `IDENTITY_CAPTURED`. */
    authorizer_status?: string;
    email_id?: string;
    full_name?: string;
    mobile_number?: string;
  };
}

/**
 * Response of `POST /onboarding/v1/authorizer/confirm`, sent with no body when
 * the authoriser confirms the review. Ends the authoriser journey.
 */
export type AuthorizerConfirmResponse = OnboardingResponseEnvelope;

/** Body of `POST /onboarding/v1/authorizer/capture-funding`. */
export interface AuthorizerCaptureFundingPayload {
  /** The corporate account, as a UAE IBAN. */
  funding_iban: string;
  /** The signed declaration. */
  documents: UploadedCompanyDocument[];
}

/** Response of `GET /onboarding/v1/applications/verification`. */
export interface VerificationResponse extends OnboardingResponseEnvelope {
  data?: VerificationSnapshot;
}

/**
 * What `GET /authorizer/verification` holds for the authoriser's Emirates ID:
 * the same names `POST /authorizer/capture-eid` sends, number unmasked.
 */
export interface AuthorizerVerificationData {
  emirates_id_number?: string;
  /** ISO `yyyy-MM-dd`. */
  identity_expiry_date?: string;
  name_english?: string;
  name_arabic?: string;
  /** ISO `yyyy-MM-dd`. */
  date_of_birth?: string;
  country_of_birth?: string;
  occupation?: string;
  alias_name?: string;
  /** `M`, `F` or `O`. */
  gender?: string;
  place_of_residence?: string;
  /** `Y` or `N`. */
  dual_nationality_flag?: string;
  dual_nationality_countries?: string[];
  /** Coded `AUTHORIZER_EID_FRONT` and `AUTHORIZER_EID_BACK`. */
  documents?: VerificationDocument[];
}

/** Response of `GET /authorizer/verification`, envelope included. */
export interface AuthorizerVerificationResponse {
  status: string;
  data?: AuthorizerVerificationData;
}

/**
 * Response of `GET /onboarding/v1/applications/financial-details`. `data` has
 * the same shape as the review's `financial_details` section: the status plus
 * the one detail block that goes with it.
 */
export interface FinancialDetailsResponse extends OnboardingResponseEnvelope {
  data?: ReviewFinancialDetailsData;
}

/** Response of `GET /onboarding/v1/applications/additional-details` (FATCA answers). */
export interface AdditionalDetailsResponse extends OnboardingResponseEnvelope {
  data?: ReviewAdditionalDetailsData;
}

/** Response of `GET /onboarding/v1/applications/card-details`. */
export interface CardDetailsResponse extends OnboardingResponseEnvelope {
  data?: ReviewCardDetailsData;
}

/* --- Company details (corporate journey) ---
 *
 * The service is still being built, so these field names are assumed from the
 * screen and have to be checked against the contract once it exists.
 */

/** Body of `POST /onboarding/v1/applications/capture-company-details`. */
export interface CaptureCompanyDetailsPayload {
  company_name_arabic: string;
  company_name_english: string;
  trade_license_number: string;
  /** ISO `yyyy-MM-dd`. */
  trade_license_issue_date: string;
  /** ISO `yyyy-MM-dd`. */
  trade_license_expiry_date: string;
  /** E.164, e.g. +97142223333. */
  company_telephone_number: string;
  /** One entry: the trade license. */
  documents: UploadedCompanyDocument[];
}

/** Response of the capture-company-details call. */
export interface CaptureCompanyDetailsResponse extends OnboardingResponseEnvelope {
  application_reference_number?: string;
  application_stage?: string;
}

/** What `GET /onboarding/v1/applications/company-details` holds. */
export interface ReviewCompanyDetailsData {
  company_name_arabic?: string;
  company_name_english?: string;
  trade_license_number?: string;
  /** ISO `yyyy-MM-dd`. */
  trade_license_issue_date?: string;
  /** ISO `yyyy-MM-dd`. */
  trade_license_expiry_date?: string;
  /** E.164, e.g. +971501234567. */
  company_telephone?: string;
  /** The trade license, with its contents, so the upload field can show it. */
  document?: VerificationDocument;
}

/** Response of `GET /onboarding/v1/applications/company-details`. */
export interface CompanyDetailsResponse extends OnboardingResponseEnvelope {
  data?: ReviewCompanyDetailsData;
}

/* --- Company business information (corporate journey) ---
 *
 * The service is still being built, so these field names are assumed from the
 * screen and have to be checked against the contract once it exists.
 */

/** One owner or shareholder, as the capture call takes them. */
export interface CompanyShareholderPayload {
  name: string;
  /** ISO-3166 alpha-3, from the nationality lookup. */
  nationality_code: string;
  /** ISO `yyyy-MM-dd`. */
  date_of_birth: string;
  /** Whole percent, 1 to 100. */
  shareholding_percentage: number;
  /** Whether this person signs off the application. */
  is_approving_signatory: 'Y' | 'N';
}

/** Body of `POST /onboarding/v1/applications/capture-company-business`. */
export interface CaptureCompanyBusinessInformationPayload {
  holding_company_flag: 'Y' | 'N';
  /** A fixed value: the screen no longer asks for the related entities. */
  holding_entities: string[];
  /** Empty unless the company is part of a holding company. */
  industrial_sector: string;
  /** ISO-3166 alpha-3, e.g. `ARE`. Empty unless it is part of a holding company. */
  country_codes: string[];
  shareholders: CompanyShareholderPayload[];
}

/** Response of the capture-company-business-information call. */
export interface CaptureCompanyBusinessInformationResponse extends OnboardingResponseEnvelope {
  application_reference_number?: string;
  application_stage?: string;
}

/** What `GET /onboarding/v1/applications/company-business` holds. */
export interface ReviewCompanyBusinessInformationData {
  /** `Y` or `N`. */
  holding_company_flag?: string;
  /** Not shown on the screen any more; the capture call sends a fixed value. */
  holding_entities?: string[];
  industrial_sector?: string;
  /** ISO-3166 alpha-3, e.g. `ARE`. */
  country_codes?: string[];
  shareholders?: {
    /** Position in the table, lowest first. */
    display_order?: number;
    name?: string;
    nationality_code?: string;
    date_of_birth?: string;
    shareholding_percentage?: number | string;
    /** `Y` or `N`. */
    is_approving_signatory?: string;
  }[];
}

/** Response of `GET /onboarding/v1/applications/company-business`. */
export interface CompanyBusinessInformationResponse extends OnboardingResponseEnvelope {
  data?: ReviewCompanyBusinessInformationData;
}

/* --- Company funding (corporate journey) ---
 *
 * The funding account the card is loaded from, the authorised-signatory answer,
 * and the signed self-certification that goes with it.
 */

/**
 * Body of `POST /onboarding/v1/applications/capture-authorizer-details`, sent
 * when the applicant is not an authorised signatory themselves.
 */
export interface CaptureAuthorisedSignatoryPayload {
  authorizer_name: string;
  authorizer_email: string;
  /** E.164, e.g. +971501234567. */
  authorizer_mobile: string;
}

/** Response of the capture-authorizer-details call. */
export interface CaptureAuthorisedSignatoryResponse extends OnboardingResponseEnvelope {
  application_stage?: string;
}

/** What `GET /onboarding/v1/applications/authorizer-details` holds. */
export interface ReviewAuthorisedSignatoryData {
  authorizer_name?: string;
  authorizer_email?: string;
  /** E.164, e.g. +971501234567. */
  authorizer_mobile?: string;
  /** Where the signatory's part stands, e.g. `NOMINATED`. */
  authorizer_status?: string;
}

/** Response of `GET /onboarding/v1/applications/authorizer-details`. */
export interface AuthorisedSignatoryResponse extends OnboardingResponseEnvelope {
  data?: ReviewAuthorisedSignatoryData;
}

/** Body of `POST /onboarding/v1/applications/capture-company-funding`. */
export interface CaptureCompanyFundingPayload {
  /** The corporate account, as a UAE IBAN. */
  funding_iban: string;
  /** `Y` or `N`. */
  applicant_is_authorised_signatory: string;
  /** The signed declaration; empty when the applicant is not the signatory. */
  documents: UploadedCompanyDocument[];
}

/** Response of the capture-company-funding call. */
export interface CaptureCompanyFundingResponse extends OnboardingResponseEnvelope {
  application_reference_number?: string;
  application_stage?: string;
}

/** What `GET /onboarding/v1/applications/company-funding` holds. */
export interface ReviewCompanyFundingData {
  /** UAE IBAN, e.g. AE230400000111110000123. */
  funding_iban?: string;
  /** `Y` or `N`. */
  applicant_is_authorised_signatory?: string;
  /**
   * The signed FATCA self-certification, with its contents, so the upload field
   * can show what is on file.
   */
  document?: VerificationDocument;
}

/** Response of `GET /onboarding/v1/applications/company-funding`. */
export interface CompanyFundingResponse extends OnboardingResponseEnvelope {
  data?: ReviewCompanyFundingData;
}

/* --- Company documents (corporate journey) ---
 *
 * The service is still being built, so the endpoint and these field names are
 * assumed from the screen and have to be checked against the contract.
 */

/** Body of `POST /onboarding/v1/applications/capture-company-documents`. */
export interface CaptureCompanyDocumentsPayload {
  /** One entry per attached document; the optional one is simply left out. */
  documents: UploadedCompanyDocument[];
}

/** Response of the capture-company-documents call. */
export interface CaptureCompanyDocumentsResponse extends OnboardingResponseEnvelope {
  application_reference_number?: string;
  application_stage?: string;
}

/** What `GET /onboarding/v1/applications/company-documents` holds. */
export interface ReviewCompanyDocumentsData {
  /** One entry per document on file, each with its contents. */
  documents?: VerificationDocument[];
}

/** Response of `GET /onboarding/v1/applications/company-documents`. */
export interface CompanyDocumentsResponse extends OnboardingResponseEnvelope {
  data?: ReviewCompanyDocumentsData;
}

/**
 * What `GET /onboarding/v1/applications/corporate-card-details` holds. The
 * corporate journey's own names, which differ from the individual read-back's.
 */
export interface CorporateCardDetailsData {
  embossed_name?: string;
  company_embossed_name?: string;
  /** `EN` or `AR`. */
  preferred_language?: string;
  address_line_1?: string;
  address_line_2?: string;
  address_line_3?: string;
  address_line_4?: string;
  city?: string;
  emirate?: string;
}

/** Response of `GET /onboarding/v1/applications/corporate-card-details`. */
export interface CorporateCardDetailsResponse extends OnboardingResponseEnvelope {
  data?: CorporateCardDetailsData;
}

/* --- Cardholder declaration --- */

/** One statement the applicant has to agree to. */
export interface DeclarationClause {
  /** Stable key, e.g. `terms_and_conditions`; the form state is keyed by it. */
  clause_key: string;
  text: string;
  /** Position on screen, lowest first. */
  display_order: number;
  /** Whether the box starts out ticked. */
  pre_checked: boolean;
}

/** The `data` of the declaration-version response. */
export interface DeclarationVersionData {
  application_stage?: string;
  declaration_version_id: number;
  /** Human-readable version, e.g. `2026-09`. */
  version_code: string;
  clauses: DeclarationClause[];
}

/** Response of `GET /onboarding/v1/applications/declaration-version`. */
export interface DeclarationVersionResponse extends OnboardingResponseEnvelope {
  data?: DeclarationVersionData;
}

/** The `clauses` of the capture-declaration body: one flag per statement. */
export interface CaptureDeclarationClauses {
  terms_and_conditions: boolean;
  terms_variation: boolean;
  privacy_statement: boolean;
  personal_data_consent: boolean;
  confidential_info_disclosure: boolean;
  key_facts_statement: boolean;
  fees_and_charges: boolean;
}

/** Body of `POST /onboarding/v1/applications/capture-declaration`. */
export interface CaptureDeclarationPayload {
  clauses: CaptureDeclarationClauses;
  declaration_version_id: number;
}

/** Response of the capture-declaration call, which submits the application. */
export interface CaptureDeclarationResponse extends OnboardingResponseEnvelope {
  application_reference_number?: string;
  /** e.g. `SUBMITTED`. */
  application_status?: string;
  /**
   * Corporate journey: `Y` when the authorised signatory still has to approve
   * the request by email, `N` when the application is complete.
   */
  authorizer_approval_required?: string;
}