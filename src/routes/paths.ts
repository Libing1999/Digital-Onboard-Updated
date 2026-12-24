/**
 * One path per screen. The journey starts at `/get-started`, and `/verify-email`
 * is fixed by the link in the verification email.
 */
export const paths = {
  landing: '/get-started',
  personalInformation: '/personal-information',
  submissionError: '/submission-error',
  /** The code emailed by the start call. */
  emailOtp: '/email-otp',
  /** Opened by the "resume your application" email link, with `?token=...`. */
  resume: '/resume',
  /** The code texted once the email code has been accepted. */
  otp: '/otp',
  identityVerification: '/identity-verification',
  /** The live face check (UAEKYC), before EID Details. Applicant journeys only. */
  faceVerification: '/face-verification',
  eidDetails: '/eid-details',
  /** Individual journey only. */
  financialDetails: '/financial-details',
  /** Corporate journey only, after EID Details. */
  companyDetails: '/company-details',
  /** Corporate journey only, after Company Details. */
  companyBusinessInformation: '/company-business-information',
  /** Corporate journey only, after Company's Business Information. */
  uploadCompanyDocuments: '/upload-company-documents',
  /** Corporate journey only, after Card Details: the IBAN and authoriser check. */
  companyFunding: '/company-funding',
  /** Corporate journey only, after the authoriser check when the answer is "No". */
  authorisedSignatory: '/authorised-signatory',
  /**
   * Authoriser journey: opened by the link emailed to the authorised
   * signatory, with `?appRef=...&token=...`.
   */
  authorizerApprove: '/authorizer/approve',
  /** Authoriser journey: "Tell us about yourself", once the link is accepted. */
  authorizerPersonalInformation: '/authorizer/personal-information',
  /** Authoriser journey: the FATCA declaration and IBAN, after the company documents. */
  authorizerFatca: '/authorizer/fatca-declaration',
  /** Individual journey only. */
  additionalDetails: '/additional-details',
  cardDetails: '/card-details',
  review: '/review',
  declaration: '/declaration',
  applicationSubmitted: '/application-submitted',
} as const;

export type AppPath = (typeof paths)[keyof typeof paths];