import { create } from 'zustand';

import { clearAuthSession, setAuthSession } from '@/services/authSession';
import {
  clearAuthorizerSession,
  getAuthorizerSession,
  saveAuthorizerSession,
} from '@/services/authorizerSession';
import { getSessionCodes } from '@/services/sessionCodes';
import { maskEmail, maskUaeMobile } from '@/utils/validation';
import type {
  AuthorizerPersonalInformationForm,
  AuthorizerStartResponse,
  CompleteApplicationResponse,
  OnboardingSession,
  PersonalInformationForm,
  ResumeApplicationResponse,
  StartApplicationResponse,
  VerifyEidResponse,
  VerifyEmailOtpResponse,
  VerifyOtpResponse,
} from '@/types';

export interface OnboardingStore extends OnboardingSession {
  /**
   * The details the journey was started with. Both OTP screens read them -
   * the complete call sends the name, and the masked number names the
   * destination - and a retry after a failure starts pre-filled from them.
   */
  personalInformationDraft: PersonalInformationForm | null;
  savePersonalInformationDraft: (values: PersonalInformationForm) => void;
  /**
   * The authoriser's answers from their first screen. The complete call sends
   * them again once the mobile code is accepted, as it does the applicant's.
   */
  authorizerDraft: AuthorizerPersonalInformationForm | null;
  /**
   * Stores what the authoriser's start call returned - the journey the two OTP
   * screens verify against - with the answers it was started from.
   */
  startAuthorizerJourney: (result: {
    response: AuthorizerStartResponse;
    values: AuthorizerPersonalInformationForm;
  }) => void;
  /**
   * Wipes the details kept for the complete calls and for a retry. Every other
   * screen reads its values back from its own GET.
   */
  clearDrafts: () => void;
  /** Stores what the start call returned, for the two OTP screens that follow. */
  startJourney: (result: {
    response: StartApplicationResponse;
    emailAddress: string;
    /** As entered; masked here so the OTP screens can name the destination. */
    mobileNumber: string;
  }) => void;
  /** Stores what verify-email-otp returned: where the mobile code was sent. */
  setEmailOtpVerified: (response: VerifyEmailOtpResponse) => void;
  /**
   * Stores what the complete call returned. The access token goes to the auth
   * session, never into this store, so no component can render it.
   */
  setCompletedApplication: (response: CompleteApplicationResponse) => void;
  /** Stores what the resume link returned, for the OTP screen that follows. */
  setResumeSession: (response: ResumeApplicationResponse) => void;
  /**
   * A returning authoriser: their link carried a journey step, so they skip
   * their first screen and the email code, and verify the mobile code against
   * the application, as a resumed applicant does.
   */
  resumeAuthorizer: (applicationReferenceNumber: string) => void;
  /**
   * Stores what verify-otp returned, on the resumed journey that still uses it.
   * The access token goes to the auth session, as above.
   */
  setAuthentication: (response: VerifyOtpResponse) => void;
  /** Stores what verify-eid returned: card id, verified flag and new stage. */
  setIdentityVerification: (response: VerifyEidResponse) => void;
  /** Clears the application, keeping the codes the journey started with. */
  reset: () => void;
}

/**
 * The product being applied for, handed over by the referring site and taken
 * out of the entry URL at start-up by `captureSessionCodes`. Nothing is
 * substituted when a code is missing - the payload carries whatever was handed
 * over, so a wrong entry link fails loudly rather than silently applying for
 * the wrong product.
 */
const readSessionCodes = (): Pick<OnboardingSession, 'productCode' | 'requestModeCode'> =>
  getSessionCodes();

const emptyApplication = {
  journeyId: null,
  transactionId: null,
  applicationReferenceNumber: null,
  applicationStatus: null,
  emailAddress: null,
  maskedMobileNumber: null,
  maskedEmail: null,
  otpExpirySeconds: null,
  applicationStage: null,
  resumeStage: null,
  corporateJourneyStep: null,
  isAuthenticated: false,
  identityDocumentsVerified: false,
  cardId: null,
  applicationStageId: null,
} satisfies Omit<OnboardingSession, 'productCode' | 'requestModeCode'>;

/** Journey-wide state. Read it with a selector: `useOnboardingStore((s) => s.productCode)`. */
export const useOnboardingStore = create<OnboardingStore>()((set) => ({
  ...readSessionCodes(),
  ...emptyApplication,
  personalInformationDraft: null,

  savePersonalInformationDraft: (values) => {
    set({ personalInformationDraft: values });
  },

  authorizerDraft: null,

  startAuthorizerJourney: ({ response, values }) => {
    set({
      // The start call may not echo the journey the consume-link call opened.
      journeyId: response.journey_id ?? getAuthorizerSession()?.journeyId ?? null,
      authorizerDraft: values,
      // The service masks nothing here and the screen asks for no email, so
      // the email screen falls back to its own wording, and the number entered
      // stands in until verify-email-otp answers with the service's masking.
      emailAddress: null,
      maskedEmail: null,
      maskedMobileNumber: values.mobileNumber ? maskUaeMobile(values.mobileNumber) : null,
    });
  },

  clearDrafts: () => {
    set({ personalInformationDraft: null, authorizerDraft: null });
  },

  startJourney: ({ response, emailAddress, mobileNumber }) => {
    // An applicant's journey: nothing left over from an authoriser's.
    clearAuthorizerSession();
    set({
      journeyId: response.journey_id ?? null,
      // Quoted by Resend OTP; a new journey has none unless the service sends it.
      applicationReferenceNumber: response.application_reference_number ?? null,
      authorizerDraft: null,
      emailAddress,
      // The service masks neither at this point: the email screen names the
      // address just entered, and the number stands in until verify-email-otp
      // answers with the service's own masking.
      maskedEmail: maskEmail(emailAddress),
      maskedMobileNumber: maskUaeMobile(mobileNumber),
    });
  },

  setEmailOtpVerified: (response) => {
    set((current) => ({
      journeyId: response.journey_id ?? current.journeyId,
      applicationReferenceNumber:
        response.application_reference_number ?? current.applicationReferenceNumber,
      maskedMobileNumber: response.masked_mobile_number ?? current.maskedMobileNumber,
    }));
  },

  setCompletedApplication: (response) => {
    if (response.access_token) {
      setAuthSession({
        access_token: response.access_token,
        token_type: response.token_type ?? 'Bearer',
        expires_in: response.expires_in ?? 0,
      });
    }

    set({
      applicationReferenceNumber: response.application_reference_number ?? null,
      applicationStatus: response.application_status ?? null,
      applicationStage: response.application_stage ?? null,
      corporateJourneyStep: response.corporate_journey_step ?? null,
      isAuthenticated: true,
      // The journey is spent once the application exists.
      journeyId: null,
    });
  },

  setResumeSession: (response) => {
    // The same resume link serves the authorised signatory, who is told apart
    // by the authoriser fields: their journey carries on from here, so every
    // later screen calls the authoriser's endpoints. Anyone else is an
    // applicant, with nothing left over from an authoriser's journey.
    const authorizerStep = response.authorizer_journey_step?.trim() ?? '';
    if (authorizerStep || response.authorizer_id !== undefined) {
      saveAuthorizerSession({
        applicationReferenceNumber: response.application_reference_number,
        applicationId: response.application_id ?? null,
        journeyId: null,
        journeyStep: authorizerStep || null,
      });
    } else {
      clearAuthorizerSession();
    }

    set({
      // No journey and no draft: the mobile screen takes the verify-otp path.
      journeyId: null,
      authorizerDraft: null,
      transactionId: response.transaction_id,
      applicationReferenceNumber: response.application_reference_number,
      maskedMobileNumber: response.masked_mobile_number,
      // Kept apart from `applicationStage`: verify-otp overwrites that one.
      resumeStage: response.application_stage,
      corporateJourneyStep: response.corporate_journey_step ?? null,
    });
  },

  resumeAuthorizer: (applicationReferenceNumber) => {
    set({
      applicationReferenceNumber,
      // No journey and no draft, so the mobile screen takes the verify-otp path.
      journeyId: null,
      authorizerDraft: null,
      personalInformationDraft: null,
      // The link names no number; the screen falls back to its own wording.
      maskedMobileNumber: null,
      isAuthenticated: false,
    });
  },

  setAuthentication: (response) => {
    setAuthSession(response);

    // The resume link does not say whose it was; verify-otp does, with the
    // authoriser's own step. That makes this the authoriser's journey, so the
    // screens after it call their endpoints and the step decides where it goes.
    const authorizerStep = response.authorizer_journey_step?.trim() ?? '';
    if (authorizerStep) {
      const existing = getAuthorizerSession();
      saveAuthorizerSession({
        applicationReferenceNumber: response.application_reference_number,
        applicationId: existing?.applicationId ?? null,
        journeyId: null,
        journeyStep: authorizerStep,
      });
    }

    set((current) => ({
      transactionId: response.transaction_id,
      applicationReferenceNumber: response.application_reference_number,
      applicationStage: response.application_stage,
      // verify-otp's own step wins; otherwise the one the resume link gave.
      corporateJourneyStep: response.corporate_journey_step ?? current.corporateJourneyStep,
      isAuthenticated: true,
    }));
  },

  setIdentityVerification: (response) => {
    set({
      transactionId: response.transaction_id,
      applicationReferenceNumber: response.application_reference_number,
      // A successful capture is the confirmation; the flag is optional in the
      // response, so only an explicit 'N' counts against it.
      identityDocumentsVerified: response.identity_documents_verified !== 'N',
      cardId: response.card_id ?? null,
      applicationStageId: response.application_stage_id ?? null,
      applicationStage: response.application_stage,
    });
  },

  reset: () => {
    clearAuthSession();
    set({ ...emptyApplication, personalInformationDraft: null, authorizerDraft: null });
  },
}));