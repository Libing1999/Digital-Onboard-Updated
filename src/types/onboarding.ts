/** A single document/detail an applicant has to bring to the journey. */
export interface RequirementItem {
  id: string;
  label: string;
}

/** One column of the "documents you need" panel. */
export interface ApplicantRequirementGroup {
  id: string;
  title: string;
  requirements: readonly RequirementItem[];
}

/**
 * Values carried across the journey: the codes picked up from the entry
 * URL/previous page, plus what the API returns for the created application.
 */
export interface OnboardingSession {
  productCode: string;
  requestModeCode: string;
  /**
   * From the start call. Identifies the journey through both OTP steps and the
   * complete call; null once the application itself exists, and on a resumed
   * application, which never had one.
   */
  journeyId: string | null;
  transactionId: string | null;
  applicationReferenceNumber: string | null;
  applicationStatus: string | null;
  emailAddress: string | null;
  /** Masked by verify-email-otp; shown on the mobile OTP screen. */
  maskedMobileNumber: string | null;
  /** Masked here from the address entered; shown on the email OTP screen. */
  maskedEmail: string | null;
  /** How long the current OTP stays valid, when the service says. */
  otpExpirySeconds: number | null;
  /** From the complete call, e.g. `PERSONAL_INFO`. */
  applicationStage: string | null;
  /**
   * From the resume link: the stage the applicant had finished. Decides where
   * they rejoin once the OTP is accepted, so it is kept apart from
   * `applicationStage`, which verify-otp overwrites.
   */
  resumeStage: string | null;
  /**
   * Corporate journey: `corporate_journey_step`, the step finished. When the
   * service sends it, it decides where a resumed corporate applicant rejoins.
   */
  corporateJourneyStep: string | null;
  /** True once the application exists. The token itself is not kept here. */
  isAuthenticated: boolean;
  /** `identity_documents_verified` from verify-eid. */
  identityDocumentsVerified: boolean;
  /** MML `proxy_card_id`, stored as `instr_proxy_id`. */
  cardId: string | null;
  /** `application_stage_id`, e.g. 2 for VERIFICATION. */
  applicationStageId: number | null;
}

/** Everything the landing page renders above the call to action. */
export interface OnboardingIntroContent {
  titleLines: readonly string[];
  subtitle: string;
  ctaLabel: string;
  applicantGroups: readonly ApplicantRequirementGroup[];
}