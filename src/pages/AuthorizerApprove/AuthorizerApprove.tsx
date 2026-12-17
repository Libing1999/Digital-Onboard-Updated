import { Loader2, TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Card } from '@/components/Card/Card';
import { Container } from '@/components/Container/Container';
import { ApiError } from '@/services/api/client';
import { consumeAuthorizerLink, failureMessage } from '@/services/api/onboardingApi';
import { authorizerContent } from '@/services/authorizerContent';
import { saveAuthorizerSession } from '@/services/authorizerSession';
import { getQueryParam } from '@/utils/url';

const { link } = authorizerContent;

type LinkState = 'verifying' | 'missing' | 'failed';

export interface AuthorizerApproveProps {
  /** Opens the authoriser's first screen once the service accepts the link. */
  onVerified?: () => void;
}

/**
 * The page the link emailed to the authorised signatory opens:
 * `/authorizer/approve?appRef=...&token=...`.
 *
 * Sends both values to the service. When it accepts them, the application is
 * remembered for the rest of the visit and the authoriser moves straight on;
 * otherwise the service's own reason is shown. There is no way forward from a
 * bad link, so no action is offered.
 */
export function AuthorizerApprove({ onVerified }: AuthorizerApproveProps) {
  const [state, setState] = useState<LinkState>('verifying');
  /** What the service said went wrong, when it said anything. */
  const [apiMessage, setApiMessage] = useState<string | null>(null);
  /** StrictMode mounts effects twice in development; a link is consumed once. */
  const hasRequested = useRef(false);

  useEffect(() => {
    if (hasRequested.current) {
      return;
    }
    hasRequested.current = true;

    const applicationReferenceNumber = getQueryParam('appRef');
    const token = getQueryParam('token');

    if (!applicationReferenceNumber || !token) {
      setState('missing');
      return;
    }

    consumeAuthorizerLink({ token, application_reference_number: applicationReferenceNumber })
      .then((response) => {
        if (response.status !== 'SUCCESS') {
          setApiMessage(failureMessage(response));
          setState('failed');
          return;
        }

        saveAuthorizerSession({
          applicationReferenceNumber:
            response.application_reference_number ?? applicationReferenceNumber,
          applicationId: response.application_id ?? null,
          journeyId: response.journey_id ?? null,
          journeyStep: response.authorizer_journey_step ?? null,
        });
        onVerified?.();
      })
      .catch((error: unknown) => {
        setApiMessage(error instanceof ApiError ? error.message : null);
        setState('failed');
      });
  }, [onVerified]);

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
              {link.verifyingTitle}
            </h1>
            <p className="mt-3 max-w-88 text-note leading-relaxed text-muted" role="status">
              {link.verifyingMessage}
            </p>
          </>
        ) : (
          <>
            <span
              className="flex size-11 items-center justify-center rounded-full bg-danger-surface text-danger [&>svg]:size-6"
              aria-hidden="true"
            >
              <TriangleAlert strokeWidth={1.75} />
            </span>
            <h1 className="mt-6 text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
              {state === 'missing' ? link.missingTitle : link.failedTitle}
            </h1>
            <p className="mt-3 max-w-88 text-note leading-relaxed text-muted" role="alert">
              {state === 'missing' ? link.missingMessage : (apiMessage ?? link.failedMessage)}
            </p>
          </>
        )}
      </Card>
    </Container>
  );
}