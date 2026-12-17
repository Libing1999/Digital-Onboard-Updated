import { useCallback, useRef, useState, type FormEvent } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { Container } from '@/components/Container/Container';
import { OtpInput } from '@/components/OtpInput/OtpInput';
import { useCountdown } from '@/hooks/useCountdown';
import { ApiError } from '@/services/api/client';
import {
  buildAuthorizerCompletePayload,
  buildCompleteApplicationPayload,
  completeApplication,
  completeAuthorizer,
  failureMessage,
  sendOtp,
  verifyEmailOtp,
  verifyMobileOtp,
  verifyOtp,
} from '@/services/api/onboardingApi';
import { getAuthorizerSession, saveAuthorizerSession } from '@/services/authorizerSession';
import { buildExpiryMessage, otpVerificationContent } from '@/services/otpVerificationContent';
import { useOnboardingStore } from '@/store/onboardingStore';
import { maskEmail, maskUaeMobile } from '@/utils/validation';

const content = otpVerificationContent;
const genericFailure = 'Something went wrong. Please try again in a moment.';

export interface VerifyOtpProps {
  /** Which code this screen takes: the emailed one, or the texted one. */
  channel: 'email' | 'mobile';
  /**
   * Moves on once the code has been accepted, with the confirmation to show:
   * the service's own wording where there is one, otherwise this step's.
   */
  onVerified?: (message: string) => void;
}

/** What a step's calls came back with: a message to show, either way. */
type VerificationResult = { failure: string } | { success: string };

/**
 * One of the two OTP steps.
 *
 * The email code is verified against the journey, and the same call sends the
 * mobile code. The mobile code finishes the journey: it is verified, then the
 * complete call writes the application and hands back the access token, with
 * no screen in between. An application resumed from an email link has no
 * journey and keeps to the older verify-otp call, which answers with the token
 * itself.
 */
export function VerifyOtp({ channel, onVerified }: VerifyOtpProps) {
  const isEmailStep = channel === 'email';
  const wording = isEmailStep ? content.email : content.mobile;

  const journeyId = useOnboardingStore((state) => state.journeyId);
  const applicationReferenceNumber = useOnboardingStore(
    (state) => state.applicationReferenceNumber,
  );
  const maskedMobileNumber = useOnboardingStore((state) => state.maskedMobileNumber);
  const maskedEmail = useOnboardingStore((state) => state.maskedEmail);
  const emailAddress = useOnboardingStore((state) => state.emailAddress);
  const productCode = useOnboardingStore((state) => state.productCode);
  const requestModeCode = useOnboardingStore((state) => state.requestModeCode);
  /** The details the journey was started with; the complete call sends them on. */
  const draft = useOnboardingStore((state) => state.personalInformationDraft);
  /** The authoriser's answers, for their complete call. */
  const authorizerDraft = useOnboardingStore((state) => state.authorizerDraft);
  const setEmailOtpVerified = useOnboardingStore((state) => state.setEmailOtpVerified);
  const setCompletedApplication = useOnboardingStore((state) => state.setCompletedApplication);
  const setAuthentication = useOnboardingStore((state) => state.setAuthentication);

  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inFlight = useRef(false);
  /** How many codes have been re-issued; two is the limit, three codes in all. */
  const [resendCount, setResendCount] = useState(0);
  const [isResending, setIsResending] = useState(false);

  /**
   * The wait before Resend OTP can be pressed, the same on every step. Each
   * resend bumps the count, which starts the wait again.
   */
  const { formatted, hasExpired: canPressResend } = useCountdown(
    content.resendWaitSeconds,
    resendCount,
  );

  /**
   * Both codes, on every journey, are re-sent by `send-otp` against the
   * application's reference number: the store's (a resumed application, or one
   * a journey call returned), otherwise the one from the authoriser's link.
   */
  const resendReference =
    applicationReferenceNumber ?? getAuthorizerSession()?.applicationReferenceNumber ?? '';
  const resendsUsedUp = resendCount >= content.maxResends;

  /**
   * What the screen names as the destination: the service's own masking wins,
   * then the value entered in this tab, then wording with no address in it.
   */
  const destination = isEmailStep
    ? (maskedEmail ?? (emailAddress ? maskEmail(emailAddress) : null) ?? wording.fallbackDestination)
    : (maskedMobileNumber ??
      (draft?.mobileNumber ? maskUaeMobile(draft.mobileNumber) : null) ??
      wording.fallbackDestination);

  const handleChange = useCallback((next: string) => {
    setOtp(next);
    setError(null);
  }, []);

  /** Asks the service for a fresh code and restarts the countdown. */
  const handleResend = useCallback(() => {
    if (isResending || !canPressResend || resendsUsedUp) {
      return;
    }

    // Always sent: without a reference the service says what is missing.
    setIsResending(true);
    setError(null);

    sendOtp(resendReference)
      .then((response) => {
        if (response.status !== 'SUCCESS') {
          setError(failureMessage(response));
          return;
        }

        // A new code, so the wait starts again.
        setResendCount((count) => count + 1);
        setOtp('');
      })
      .catch((requestError: unknown) => {
        setError(requestError instanceof ApiError ? requestError.message : genericFailure);
      })
      .finally(() => {
        setIsResending(false);
      });
  }, [canPressResend, isResending, resendReference, resendsUsedUp]);

  /** Runs the step's calls; answers with the message to show, or null on success. */
  const runVerification = useCallback(async (): Promise<VerificationResult> => {
    if (isEmailStep) {
      if (!journeyId) {
        return { failure: content.missingJourney };
      }

      const response = await verifyEmailOtp({ journey_id: journeyId, otp });
      if (response.status !== 'SUCCESS') {
        return { failure: failureMessage(response) };
      }

      setEmailOtpVerified(response);
      return { success: response.message?.trim() || wording.successMessage };
    }

    // A resumed application: no journey, and verify-otp hands back the token.
    if (!journeyId) {
      const response = await verifyOtp({
        application_reference_number: applicationReferenceNumber ?? '',
        otp,
      });
      if (response.status !== 'SUCCESS') {
        return { failure: failureMessage(response) };
      }

      setAuthentication(response);
      return { success: response.message?.trim() || content.mobile.resumedMessage };
    }

    const verified = await verifyMobileOtp({ journey_id: journeyId, otp });
    if (verified.status !== 'SUCCESS') {
      return { failure: failureMessage(verified) };
    }

    // The authoriser's journey - started from their own first screen, which is
    // the only place that sets this draft: their own complete call writes their
    // profile against the application from the emailed link, and hands back
    // the token.
    if (authorizerDraft) {
      const session = getAuthorizerSession();
      const applicationId = session?.applicationId;
      if (applicationId === null || applicationId === undefined) {
        return { failure: content.missingJourney };
      }

      // The journey the consume-link call opened, as the start call sent it.
      const completedAuthorizer = await completeAuthorizer(
        buildAuthorizerCompletePayload(
          authorizerDraft,
          applicationId,
          session?.journeyId ?? journeyId,
        ),
      );
      if (completedAuthorizer.status !== 'SUCCESS') {
        return { failure: failureMessage(completedAuthorizer) };
      }

      // A step sent here is newer than the one the emailed link came with.
      if (session && completedAuthorizer.authorizer_journey_step) {
        saveAuthorizerSession({
          ...session,
          journeyStep: completedAuthorizer.authorizer_journey_step,
        });
      }

      setCompletedApplication(completedAuthorizer);
      return { success: wording.successMessage };
    }

    // Nothing has been written yet, so the application is created right here.
    if (!draft) {
      return { failure: content.missingJourney };
    }

    const completed = await completeApplication(
      buildCompleteApplicationPayload(draft, { productCode, requestModeCode }, journeyId),
    );
    if (completed.status !== 'SUCCESS') {
      return { failure: failureMessage(completed) };
    }

    setCompletedApplication(completed);
    // Our own wording, whatever the service says: the applicant needs to know
    // the journey carries on rather than that a record was written.
    return { success: wording.successMessage };
  }, [
    applicationReferenceNumber,
    authorizerDraft,
    draft,
    isEmailStep,
    journeyId,
    otp,
    productCode,
    requestModeCode,
    setAuthentication,
    setCompletedApplication,
    setEmailOtpVerified,
    wording.successMessage,
  ]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (inFlight.current) {
        return;
      }

      if (otp.length !== content.codeLength) {
        setError(content.invalidLength);
        return;
      }

      inFlight.current = true;
      setIsSubmitting(true);
      setError(null);

      runVerification()
        .then((result) => {
          if ('failure' in result) {
            setError(result.failure);
            return;
          }
          onVerified?.(result.success);
        })
        .catch((requestError: unknown) => {
          setError(requestError instanceof ApiError ? requestError.message : genericFailure);
        })
        .finally(() => {
          inFlight.current = false;
          setIsSubmitting(false);
        });
    },
    [onVerified, otp, runVerification],
  );

  return (
    <Container className="image-canvas flex flex-1 items-center justify-center py-10">
      <Card
        as="section"
        padding="none"
        className="flex w-full max-w-136 flex-col items-center rounded-panel px-10 pb-10 pt-12 text-center max-md:px-6 max-md:py-10 max-xs:px-4 max-xs:py-8"
      >
        <h1 className="text-[2.5rem] font-bold leading-tight text-ink max-md:text-[2rem] max-xs:text-[1.75rem]">
          {wording.title}
        </h1>

        <p className="mt-8 text-sm text-body max-md:mt-6 max-xs:text-form">
          {wording.introPrefix}{' '}
          <strong className="ms-1 whitespace-nowrap font-semibold text-ink">{destination}</strong>
        </p>

        <form className="flex w-full flex-col items-center" noValidate onSubmit={handleSubmit}>
          {/* Above the code, as in the design; pressable once the wait below runs out. */}
          <button
            className="mt-8 cursor-pointer border-0 bg-transparent p-0 text-form font-medium text-accent transition-colors duration-150 enabled:hover:text-primary-hover enabled:hover:underline enabled:hover:underline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!canPressResend || isResending || resendsUsedUp}
            onClick={handleResend}
            type="button"
          >
            {isResending ? content.resendingLabel : content.resendLabel}
          </button>

          {resendsUsedUp ? (
            <p className="mt-2 text-form text-danger" role="status">
              {content.resendExhausted}
            </p>
          ) : null}

          <OtpInput
            className="mt-6"
            disabled={isSubmitting || isResending}
            invalid={error !== null}
            label={content.codeLabel}
            length={content.codeLength}
            name="verification-code"
            onChange={handleChange}
            value={otp}
          />

          {canPressResend ? null : (
            <p className="mt-3 text-form text-muted" role="timer">
              {buildExpiryMessage(formatted)}
            </p>
          )}

          {error ? (
            <p className="mt-3 text-form text-danger" role="alert">
              {error}
            </p>
          ) : null}

          <Button
            className="mt-6"
            disabled={isSubmitting || isResending}
            fullWidth
            size="lg"
            type="submit"
          >
            {isSubmitting ? content.submittingLabel : content.submitLabel}
          </Button>
        </form>
      </Card>
    </Container>
  );
}