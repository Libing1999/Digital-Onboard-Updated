import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';

import { Toast } from '@/components/Toast/Toast';
import { MainLayout } from '@/layouts/MainLayout/MainLayout';
import { AdditionalDetails } from '@/pages/AdditionalDetails/AdditionalDetails';
import { AuthorisedSignatory } from '@/pages/AuthorisedSignatory/AuthorisedSignatory';
import { AuthorizerApprove } from '@/pages/AuthorizerApprove/AuthorizerApprove';
import { AuthorizerFatca } from '@/pages/AuthorizerFatca/AuthorizerFatca';
import { AuthorizerPersonalDetails } from '@/pages/AuthorizerPersonalDetails/AuthorizerPersonalDetails';
import { CardDetails } from '@/pages/CardDetails/CardDetails';
import { CompanyFunding } from '@/pages/CompanyFunding/CompanyFunding';
import { CompanyBusinessInformation } from '@/pages/CompanyBusinessInformation/CompanyBusinessInformation';
import { CompanyDetails } from '@/pages/CompanyDetails/CompanyDetails';
import { UploadCompanyDocuments } from '@/pages/UploadCompanyDocuments/UploadCompanyDocuments';
import { EidDetails } from '@/pages/EidDetails/EidDetails';
import { FaceVerification } from '@/pages/FaceVerification/FaceVerification';
import { FinancialDetails } from '@/pages/FinancialDetails/FinancialDetails';
import { IdentityVerification } from '@/pages/IdentityVerification/IdentityVerification';
import { Landing } from '@/pages/Landing/Landing';
import { PersonalDetails } from '@/pages/PersonalDetails/PersonalDetails';
import {
  ApplicationSubmitted,
  type ApplicationSubmittedState,
} from '@/pages/ApplicationSubmitted/ApplicationSubmitted';
import { Declaration } from '@/pages/Declaration/Declaration';
import { ResumeApplication } from '@/pages/ResumeApplication/ResumeApplication';
import { Review } from '@/pages/Review/Review';
import { SubmissionError } from '@/pages/SubmissionError/SubmissionError';
import { VerifyOtp } from '@/pages/VerifyOtp/VerifyOtp';
import { nextAction } from '@/services/api/onboardingApi';
import { authorizerPathForStep, resumePathForApplicant } from '@/services/resumeJourney';
import { getAuthorizerSession, isAuthorizerJourney } from '@/services/authorizerSession';
import { isCorporateJourney } from '@/services/sessionCodes';
import { paths } from '@/routes/paths';
import { ScrollToTop } from '@/routes/ScrollToTop';
import { ensureLookups } from '@/store/lookupStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import type {
  CaptureDeclarationResponse,
  CompanyFundingForm,
  StartApplicationResponse,
} from '@/types';

/**
 * The corporate journey replaces Financial Details and the FATCA declaration
 * with the company screens: EID Details, Company Details, Company's Business
 * Information, Upload Company Documents, Card Details, then the funding account
 * and signatory check before the review. Read from the entry URL's
 * `request_mode_code`, which is captured before the first render.
 */
const isCorporate = isCorporateJourney();
const afterEidDetails = isCorporate ? paths.companyDetails : paths.financialDetails;
const beforeCardDetails = isCorporate ? paths.uploadCompanyDocuments : paths.additionalDetails;
const afterCardDetails = isCorporate ? paths.companyFunding : paths.review;
const beforeReview = isCorporate ? paths.companyFunding : paths.cardDetails;
/** Where a corporate applicant lands if they open an individual-only screen. */
const corporateRedirect = <Navigate replace to={paths.companyDetails} />;

export function App() {
  const navigate = useNavigate();
  // Subscribed so the routes below are rebuilt on every navigation: the
  // authoriser journey begins mid-visit, when its emailed link is accepted.
  useLocation();
  /** The authoriser's journey runs through the company screens to its own FATCA step. */
  const isAuthorizer = isAuthorizerJourney();
  /** Confirmation from the API, shown in the top-right corner. */
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  /** Message from a failed submit, shown on the error screen. */
  const [submissionErrorMessage, setSubmissionErrorMessage] = useState<string | null>(null);
  const clearDrafts = useOnboardingStore((state) => state.clearDrafts);
  const resumeAuthorizer = useOnboardingStore((state) => state.resumeAuthorizer);

  // Salutations and countries feed several screens, so they load once at start.
  useEffect(() => {
    void ensureLookups();
  }, []);

  const go = useCallback(
    (path: string) => () => {
      void navigate(path);
    },
    [navigate],
  );

  /** The review screen's edit icons jump to the screen that captured a section. */
  const handleEdit = useCallback(
    (path: string) => {
      void navigate(path);
    },
    [navigate],
  );

  const dismissToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  /**
   * The journey has opened and a code is on its way. Which screen takes it is
   * the service's call: a returning applicant whose email is already verified
   * is sent a mobile code instead, and says so with `MOBILE_OTP_REQUIRED`.
   */
  const handlePersonalDetailsSubmitted = useCallback(
    (response: StartApplicationResponse) => {
      setToastMessage(response.message ?? '');
      void navigate(nextAction(response) === 'MOBILE_OTP_REQUIRED' ? paths.otp : paths.emailOtp);
    },
    [navigate],
  );

  /** Show the failure screen carrying whatever the API said went wrong. */
  const handlePersonalDetailsFailed = useCallback(
    (errorMessage: string) => {
      setSubmissionErrorMessage(errorMessage);
      void navigate(paths.submissionError);
    },
    [navigate],
  );

  /**
   * Acknowledging the declaration ends the journey: the entered values are no
   * longer needed and are dropped, and the confirmation screen is shown. A
   * corporate request that still needs the authorised signatory's approval
   * gets its own wording there, carried in the route state.
   */
  const handleJourneyCompleted = useCallback(
    (response: CaptureDeclarationResponse) => {
      clearDrafts();
      const state: ApplicationSubmittedState = {
        awaitingAuthorizerApproval:
          response.authorizer_approval_required?.trim().toUpperCase() === 'Y',
      };
      void navigate(paths.applicationSubmitted, { state });
    },
    [clearDrafts, navigate],
  );

  /**
   * The authoriser has no declaration: once the review's confirm is accepted
   * their journey is over, so the drafts go and the confirmation is shown.
   */
  const handleAuthorizerConfirmed = useCallback(() => {
    clearDrafts();
    void navigate(paths.applicationSubmitted);
  }, [clearDrafts, navigate]);

  /** Confirms the email code and moves on to the mobile one. */
  const handleEmailOtpVerified = useCallback(
    (message: string) => {
      setToastMessage(message);
      void navigate(paths.otp);
    },
    [navigate],
  );

  /**
   * Where the applicant goes once the mobile code is accepted: the step after
   * the one the service says they had finished. A new application starts at
   * `PERSONAL_INFO`; a resumed one carries the stage it had reached.
   *
   * The store is read at call time, not through a selector: the stage has just
   * been written and this runs before React re-renders, so a captured value
   * would still be the previous one.
   */
  const handleOtpVerified = useCallback(
    (message: string) => {
      setToastMessage(message);

      // The authoriser goes by their own step, not the application's stage: a
      // first visit verifies their identity, a return picks up where they left.
      if (isAuthorizerJourney()) {
        void navigate(authorizerPathForStep(getAuthorizerSession()?.journeyStep));
        return;
      }

      const { applicationStage, resumeStage, corporateJourneyStep } =
        useOnboardingStore.getState();
      // Usually immediate; after funding it first reads the signatory answer.
      void resumePathForApplicant(applicationStage ?? resumeStage, corporateJourneyStep).then(
        (path) => navigate(path),
      );
    },
    [navigate],
  );

  /**
   * After the authoriser check: an applicant who is not a signatory names the
   * one who is, on the next screen; one who is goes straight to the review.
   */
  const handleFundingSaved = useCallback(
    (values: CompanyFundingForm) => {
      void navigate(
        values.isAuthorisedSignatory === 'N' ? paths.authorisedSignatory : paths.review,
      );
    },
    [navigate],
  );

  /**
   * The emailed link has been accepted. A first visit (no
   * `authorizer_journey_step`) goes to the authoriser's first screen, then
   * both codes. A return goes straight to the mobile code, and from there to
   * the screen after the step they had finished. The link page is replaced in
   * the history, so Back cannot send the already-used token again.
   */
  const handleAuthorizerLinkAccepted = useCallback(() => {
    const session = getAuthorizerSession();

    if (session?.journeyStep?.trim()) {
      resumeAuthorizer(session.applicationReferenceNumber);
      void navigate(paths.otp, { replace: true });
      return;
    }

    void navigate(paths.authorizerPersonalInformation, { replace: true });
  }, [navigate, resumeAuthorizer]);

  const retryPersonalDetails = useCallback(() => {
    setSubmissionErrorMessage(null);
    void navigate(paths.personalInformation);
  }, [navigate]);

  return (
    <>
      <ScrollToTop />
      <MainLayout>
        <Routes>
          <Route path={paths.landing} element={<Landing onGetStarted={go(paths.personalInformation)} />} />

          <Route
            path={paths.personalInformation}
            element={
              <PersonalDetails
                onBack={go(paths.landing)}
                onFailed={handlePersonalDetailsFailed}
                onSubmitted={handlePersonalDetailsSubmitted}
              />
            }
          />

          <Route
            path={paths.submissionError}
            element={
              <SubmissionError
                onRetry={retryPersonalDetails}
                {...(submissionErrorMessage ? { message: submissionErrorMessage } : {})}
              />
            }
          />

          {/*
            Both OTP screens are the same component, so each carries a key:
            without one React would keep the first screen's state - the code
            already typed - when the second takes its place.
          */}
          <Route
            path={paths.emailOtp}
            element={<VerifyOtp channel="email" key="email-otp" onVerified={handleEmailOtpVerified} />}
          />

          <Route
            path={paths.resume}
            element={<ResumeApplication onRestart={go(paths.landing)} onVerified={go(paths.otp)} />}
          />

          {/* The authoriser journey, opened from the link emailed to the
              authorised signatory of a corporate application. */}
          <Route
            path={paths.authorizerApprove}
            element={<AuthorizerApprove onVerified={handleAuthorizerLinkAccepted} />}
          />

          <Route
            path={paths.authorizerPersonalInformation}
            element={
              isAuthorizerJourney() ? (
                // The same hand-off as the applicant's start: the toast, then
                // the code screen `next_action` names.
                <AuthorizerPersonalDetails onContinue={handlePersonalDetailsSubmitted} />
              ) : (
                <Navigate replace to={paths.landing} />
              )
            }
          />

          <Route
            path={paths.otp}
            element={<VerifyOtp channel="mobile" key="mobile-otp" onVerified={handleOtpVerified} />}
          />

          <Route
            path={paths.identityVerification}
            element={
              <IdentityVerification
                onUploadDocuments={go(isAuthorizer ? paths.eidDetails : paths.faceVerification)}
              />
            }
          />

          {/*
            The live face check, between the identity intro and EID Details.
            The authoriser journey does not include it.
          */}
          <Route
            path={paths.faceVerification}
            element={
              isAuthorizer ? (
                <Navigate replace to={paths.eidDetails} />
              ) : (
                <FaceVerification
                  onBack={go(paths.identityVerification)}
                  onContinue={go(paths.eidDetails)}
                />
              )
            }
          />

          <Route
            path={paths.eidDetails}
            element={
              <EidDetails
                onBack={go(isAuthorizer ? paths.identityVerification : paths.faceVerification)}
                onContinue={go(isAuthorizer ? paths.companyDetails : afterEidDetails)}
              />
            }
          />

          <Route
            path={paths.financialDetails}
            element={
              isCorporate ? (
                corporateRedirect
              ) : (
                <FinancialDetails
                  onBack={go(paths.eidDetails)}
                  onContinue={go(paths.additionalDetails)}
                />
              )
            }
          />

          <Route
            path={paths.additionalDetails}
            element={
              isCorporate ? (
                corporateRedirect
              ) : (
                <AdditionalDetails
                  onBack={go(paths.financialDetails)}
                  onContinue={go(paths.cardDetails)}
                />
              )
            }
          />

          <Route
            path={paths.companyDetails}
            element={
              <CompanyDetails
                onBack={go(paths.eidDetails)}
                onContinue={go(paths.companyBusinessInformation)}
              />
            }
          />

          <Route
            path={paths.companyBusinessInformation}
            element={
              <CompanyBusinessInformation
                onBack={go(paths.companyDetails)}
                onContinue={go(paths.uploadCompanyDocuments)}
              />
            }
          />

          <Route
            path={paths.uploadCompanyDocuments}
            element={
              <UploadCompanyDocuments
                onBack={go(paths.companyBusinessInformation)}
                onContinue={go(isAuthorizer ? paths.authorizerFatca : paths.cardDetails)}
              />
            }
          />

          <Route
            path={paths.authorizerFatca}
            element={
              isAuthorizer ? (
                <AuthorizerFatca
                  onBack={go(paths.uploadCompanyDocuments)}
                  onContinue={go(paths.review)}
                />
              ) : (
                <Navigate replace to={paths.landing} />
              )
            }
          />

          <Route
            path={paths.cardDetails}
            element={
              <CardDetails onBack={go(beforeCardDetails)} onContinue={go(afterCardDetails)} />
            }
          />

          <Route
            path={paths.companyFunding}
            element={
              <CompanyFunding onBack={go(paths.cardDetails)} onContinue={handleFundingSaved} />
            }
          />

          <Route
            path={paths.authorisedSignatory}
            element={
              isCorporate ? (
                <AuthorisedSignatory
                  onBack={go(paths.companyFunding)}
                  onContinue={go(paths.review)}
                />
              ) : (
                <Navigate replace to={paths.landing} />
              )
            }
          />

          <Route
            path={paths.review}
            element={
              <Review
                onBack={go(isAuthorizer ? paths.authorizerFatca : beforeReview)}
                onEdit={handleEdit}
                onSubmit={isAuthorizer ? handleAuthorizerConfirmed : go(paths.declaration)}
              />
            }
          />

          <Route
            path={paths.declaration}
            element={
              isAuthorizer ? (
                <Navigate replace to={paths.review} />
              ) : (
                <Declaration onBack={go(paths.review)} onAcknowledge={handleJourneyCompleted} />
              )
            }
          />

          <Route path={paths.applicationSubmitted} element={<ApplicationSubmitted />} />

          {/*
            Anything unknown goes back to the start of the journey. No query
            string is carried over: the product codes were taken out of the URL
            at start-up and are read from session storage from then on.
          */}
          <Route path="*" element={<Navigate replace to={paths.landing} />} />
        </Routes>
      </MainLayout>
      {toastMessage ? <Toast message={toastMessage} onDismiss={dismissToast} /> : null}
    </>
  );
}