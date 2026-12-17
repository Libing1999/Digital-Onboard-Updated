import { Check, Loader2, TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { Container } from '@/components/Container/Container';
import { ApiError } from '@/services/api/client';
import { failureMessage, resumeApplication } from '@/services/api/onboardingApi';
import { resumeContent } from '@/services/resumeContent';
import { useOnboardingStore } from '@/store/onboardingStore';
import { getQueryParam } from '@/utils/url';

type ResumeState = 'verifying' | 'verified' | 'missing-token' | 'failed';

export interface ResumeApplicationProps {
  /**
   * Opens the OTP screen. Called on a short delay after the confirmation, not
   * from a button: the service sends the code as part of validating the link.
   */
  onVerified?: () => void;
  /** Returns to the start of the journey when the link cannot be used. */
  onRestart?: () => void;
}

/**
 * The page the "resume your application" email link opens: `/resume?token=…`.
 *
 * Validates the token, stores the stage the applicant had reached, then hands
 * over to the OTP step. Where they rejoin the journey is decided after the
 * code is accepted, from that stage.
 */
export function ResumeApplication({ onVerified, onRestart }: ResumeApplicationProps) {
  const setResumeSession = useOnboardingStore((state) => state.setResumeSession);
  const [state, setState] = useState<ResumeState>('verifying');
  /** Whatever the API said, success or failure - never hard-coded here. */
  const [apiMessage, setApiMessage] = useState<string | null>(null);
  /** StrictMode mounts effects twice in development; validate once. */
  const hasRequested = useRef(false);

  useEffect(() => {
    if (hasRequested.current) {
      return;
    }
    hasRequested.current = true;

    const token = getQueryParam('token');

    if (!token) {
      setState('missing-token');
      return;
    }

    resumeApplication(token)
      .then((response) => {
        setApiMessage(failureMessage(response));

        if (response.status !== 'SUCCESS') {
          setState('failed');
          return;
        }
        setResumeSession(response);
        setState('verified');
      })
      .catch((error: unknown) => {
        setApiMessage(error instanceof ApiError ? error.message : null);
        setState('failed');
      });
  }, [setResumeSession]);

  // The code is already on its way, so the confirmation is just a beat before
  // the OTP screen rather than something to click through.
  useEffect(() => {
    if (state !== 'verified') {
      return;
    }

    const timer = setTimeout(() => {
      onVerified?.();
    }, resumeContent.successHandoffMs);

    return () => {
      clearTimeout(timer);
    };
  }, [onVerified, state]);

  return (
    <Container className="flex flex-1 items-center justify-center py-10">
      <Card
        as="section"
        padding="none"
        className="flex w-full max-w-104 flex-col items-center rounded-panel px-8 pb-12 pt-12 text-center max-md:px-6 max-md:py-10"
      >
        {state === 'verifying' ? (
          <>
            <span className="flex text-primary [&>svg]:size-8 [&>svg]:animate-spin" aria-hidden="true">
              <Loader2 strokeWidth={2} />
            </span>
            <h1 className="mt-6 text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
              {resumeContent.verifyingTitle}
            </h1>
            <p className="mt-3 max-w-88 text-note leading-relaxed text-muted" role="status">
              {resumeContent.verifyingMessage}
            </p>
          </>
        ) : null}

        {state === 'verified' ? (
          <>
            <span
              className="flex size-11 items-center justify-center rounded-full bg-success-surface text-success [&>svg]:size-6"
              aria-hidden="true"
            >
              <Check strokeWidth={2.5} />
            </span>
            <h1 className="mt-6 text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
              {resumeContent.successTitle}
            </h1>
            {/* Wording comes from the API response. */}
            <p className="mt-3 max-w-88 text-note leading-relaxed text-muted" role="status">
              {apiMessage}
            </p>
          </>
        ) : null}

        {state === 'missing-token' || state === 'failed' ? (
          <>
            <span
              className="flex size-11 items-center justify-center rounded-full bg-danger-surface text-danger [&>svg]:size-6"
              aria-hidden="true"
            >
              <TriangleAlert strokeWidth={1.75} />
            </span>
            <h1 className="mt-6 text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
              {state === 'missing-token' ? resumeContent.missingTokenTitle : resumeContent.failedTitle}
            </h1>
            <p className="mt-3 max-w-88 text-note leading-relaxed text-muted" role="alert">
              {state === 'missing-token'
                ? resumeContent.missingTokenMessage
                : (apiMessage ?? resumeContent.failedMessage)}
            </p>
            <Button className="mt-8" onClick={onRestart} variant="outline">
              {resumeContent.restartLabel}
            </Button>
          </>
        ) : null}
      </Card>
    </Container>
  );
}
