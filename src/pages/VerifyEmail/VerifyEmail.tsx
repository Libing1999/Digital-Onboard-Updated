import { useCallback, useRef, useState, type FormEvent } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { Container } from '@/components/Container/Container';
import { OtpInput } from '@/components/OtpInput/OtpInput';
import { useCountdown } from '@/hooks/useCountdown';
import { ApiError } from '@/services/api/client';
import { failureMessage, sendOtp, verifyOtp } from '@/services/api/onboardingApi';
import { buildExpiryMessage, verifyEmailContent } from '@/services/verifyEmailContent';
import { useOnboardingStore } from '@/store/onboardingStore';
import { maskUaeMobile } from '@/utils/validation';

export interface VerifyEmailProps {
  /** Moves on once the code has been accepted. */
  onVerified?: () => void;
}

/** OTP step: enter the code, then on to the EID details screen. */
export function VerifyEmail({ onVerified }: VerifyEmailProps) {
  const applicationReferenceNumber = useOnboardingStore(
    (state) => state.applicationReferenceNumber,
  );
  /** Masked by the service; present once verify-email or the resume link ran. */
  const verifiedMaskedMobile = useOnboardingStore((state) => state.maskedMobileNumber);
  /** The number captured on the personal information step, in this tab. */
  const enteredMobile = useOnboardingStore((state) => state.personalInformationDraft?.mobileNumber);
  const otpExpirySeconds = useOnboardingStore((state) => state.otpExpirySeconds);
  const setAuthentication = useOnboardingStore((state) => state.setAuthentication);

  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inFlight = useRef(false);
  /** How many codes have been re-issued; two is the limit, three codes in all. */
  const [resendCount, setResendCount] = useState(0);
  const [isResending, setIsResending] = useState(false);

  /**
   * Seconds the current code is good for. Starts with the value verify-email
   * returned and is replaced by each send-otp response, never a constant here.
   */
  const [expirySeconds, setExpirySeconds] = useState(
    otpExpirySeconds ?? verifyEmailContent.fallbackExpirySeconds,
  );
  // The resend count restarts the clock even when the new window is the same length.
  const { formatted, hasExpired } = useCountdown(expirySeconds, resendCount);
  const canResend = resendCount < verifyEmailContent.maxResends;

  /**
   * The code goes to the mobile, so that is what the screen names. The service's
   * own masking wins; otherwise the number entered in this tab is masked the
   * same way, and a reloaded tab falls back to wording with no number in it.
   */
  const destination =
    verifiedMaskedMobile ??
    (enteredMobile ? maskUaeMobile(enteredMobile) : null) ??
    verifyEmailContent.fallbackDestination;

  const handleChange = useCallback((next: string) => {
    setOtp(next);
    setError(null);
  }, []);

  /** Asks the service for a fresh code and restarts the countdown. */
  const handleResend = useCallback(() => {
    if (isResending || !canResend) {
      return;
    }

    setIsResending(true);
    setError(null);

    sendOtp(applicationReferenceNumber ?? '')
      .then((response) => {
        if (response.status !== 'SUCCESS') {
          setError(failureMessage(response));
          return;
        }
        setResendCount((count) => count + 1);
        setOtp('');
        // A new countdown, from the window the service just granted.
        setExpirySeconds(response.otp_expiry_seconds);
      })
      .catch((requestError: unknown) => {
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Something went wrong. Please try again in a moment.',
        );
      })
      .finally(() => {
        setIsResending(false);
      });
  }, [applicationReferenceNumber, canResend, isResending]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (inFlight.current) {
        return;
      }

      if (hasExpired) {
        setError(verifyEmailContent.expiredMessage);
        return;
      }

      if (otp.length !== verifyEmailContent.codeLength) {
        setError(verifyEmailContent.invalidLength);
        return;
      }

      inFlight.current = true;
      setIsSubmitting(true);
      setError(null);

      verifyOtp({ application_reference_number: applicationReferenceNumber ?? '', otp })
        .then((response) => {
          if (response.status !== 'SUCCESS') {
            setError(failureMessage(response));
            return;
          }
          setAuthentication(response);
          onVerified?.();
        })
        .catch((requestError: unknown) => {
          setError(
            requestError instanceof ApiError
              ? requestError.message
              : 'Something went wrong. Please try again in a moment.',
          );
        })
        .finally(() => {
          inFlight.current = false;
          setIsSubmitting(false);
        });
    },
    [applicationReferenceNumber, hasExpired, onVerified, otp, setAuthentication],
  );

  return (
    <Container className="image-canvas flex flex-1 items-center justify-center py-10">
      <Card
        as="section"
        padding="none"
        className="flex w-full max-w-136 flex-col items-center rounded-panel px-10 pb-10 pt-12 text-center max-md:px-6 max-md:py-10 max-xs:px-4 max-xs:py-8"
      >
        <h1 className="text-[2.5rem] font-bold leading-tight text-ink max-md:text-[2rem] max-xs:text-[1.75rem]">
          {verifyEmailContent.title}
        </h1>

        <p className="mt-8 text-sm text-body max-md:mt-6 max-xs:text-form">
          {verifyEmailContent.introPrefix}{' '}
          <strong className="ms-1 whitespace-nowrap font-semibold text-ink">{destination}</strong>
        </p>

        <form className="flex w-full flex-col items-center" noValidate onSubmit={handleSubmit}>
          <OtpInput
            className="mt-8"
            disabled={isSubmitting || isResending || hasExpired}
            invalid={error !== null}
            label={verifyEmailContent.codeLabel}
            length={verifyEmailContent.codeLength}
            name="verification-code"
            onChange={handleChange}
            value={otp}
          />

          <p className={cxExpiry(hasExpired)}>
            {hasExpired ? verifyEmailContent.expiredMessage : buildExpiryMessage(formatted)}
          </p>

          {/* The link only appears once the code lapses, and only while attempts remain. */}
          {hasExpired && canResend ? (
            <button
              className="mt-2 cursor-pointer border-0 bg-transparent p-0 text-form font-medium text-accent transition-colors duration-150 hover:text-primary-hover hover:underline hover:underline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isResending}
              onClick={handleResend}
              type="button"
            >
              {isResending ? verifyEmailContent.resendingLabel : verifyEmailContent.resendLabel}
            </button>
          ) : null}

          {hasExpired && !canResend ? (
            <p className="mt-2 text-form text-danger" role="status">
              {verifyEmailContent.resendExhausted}
            </p>
          ) : null}

          {error ? (
            <p className="mt-3 text-form text-danger" role="alert">
              {error}
            </p>
          ) : null}

          <Button
            className="mt-6"
            disabled={isSubmitting || isResending || hasExpired}
            fullWidth
            size="lg"
            type="submit"
          >
            {isSubmitting ? verifyEmailContent.submittingLabel : verifyEmailContent.submitLabel}
          </Button>
        </form>
      </Card>
    </Container>
  );
}

/** The countdown turns red once it runs out. */
const cxExpiry = (hasExpired: boolean): string =>
  hasExpired ? 'mt-4 text-form text-danger' : 'mt-4 text-form text-muted';
