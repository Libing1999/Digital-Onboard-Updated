import { Loader2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { Checkbox } from '@/components/Checkbox/Checkbox';
import { Stepper } from '@/components/Stepper/Stepper';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { ApiError } from '@/services/api/client';
import {
  buildCaptureDeclarationPayload,
  captureDeclaration,
  failureMessage,
  fetchDeclarationVersion,
} from '@/services/api/onboardingApi';
import { declarationContent } from '@/services/declarationContent';
import { declarationStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import type { CaptureDeclarationResponse, DeclarationClause } from '@/types';

const { title, acceptAll, actions, loading, empty, failure, retry } = declarationContent;

export interface DeclarationProps {
  /** Returns to the previous screen of the journey. */
  onBack?: () => void;
  /** Runs once the declaration has been accepted and the application submitted. */
  onAcknowledge?: (response: CaptureDeclarationResponse) => void;
}

/**
 * Final consent step. The statements are fetched from the service, so the
 * wording always matches the declaration version the backend holds. Every one
 * has to be ticked before "Acknowledge" becomes available, so the applicant
 * cannot agree to only part of the terms; "Accept All" ticks them in one go.
 * Acknowledging posts the answers, which submits the application.
 */
export function Declaration({ onBack, onAcknowledge }: DeclarationProps) {
  const [clauses, setClauses] = useState<DeclarationClause[] | null>(null);
  /** Version the clauses belong to; sent back with the answers. */
  const [declarationVersionId, setDeclarationVersionId] = useState<number | null>(null);
  const [agreed, setAgreed] = useState<Readonly<Record<string, boolean>>>({});
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** Blocks a second POST while one is in flight. */
  const inFlight = useRef(false);
  /** Bumped by Try again; re-runs the effect below. */
  const [attempt, setAttempt] = useState(0);
  /** StrictMode mounts effects twice in development; keep the last result only. */
  const requestId = useRef(0);

  useEffect(() => {
    const current = ++requestId.current;
    setIsLoading(true);
    setError(null);

    fetchDeclarationVersion()
      .then((response) => {
        if (current !== requestId.current) {
          return;
        }

        if (response.status !== 'SUCCESS') {
          setError(failureMessage(response));
          return;
        }

        const ordered = [...(response.data?.clauses ?? [])].sort(
          (a, b) => a.display_order - b.display_order,
        );
        setClauses(ordered);
        setDeclarationVersionId(response.data?.declaration_version_id ?? null);
        // Clauses the service marks as pre-checked start out ticked.
        setAgreed(
          Object.fromEntries(ordered.map((clause) => [clause.clause_key, clause.pre_checked])),
        );
      })
      .catch((requestError: unknown) => {
        if (current !== requestId.current) {
          return;
        }
        setError(requestError instanceof ApiError ? requestError.message : failure);
      })
      .finally(() => {
        if (current === requestId.current) {
          setIsLoading(false);
        }
      });
  }, [attempt]);

  const handleRetry = useCallback(() => {
    setAttempt((count) => count + 1);
  }, []);

  const handleChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = event.target;
    setAgreed((current) => ({ ...current, [name]: checked }));
  }, []);

  const hasClauses = clauses !== null && clauses.length > 0;

  const hasAgreedToAll = useMemo(
    () => hasClauses && clauses.every((clause) => agreed[clause.clause_key] === true),
    [agreed, clauses, hasClauses],
  );

  /**
   * Accept All ticks every statement, or clears them all when it is unticked.
   * It reads as ticked whenever every statement is, however they got there.
   */
  const handleAcceptAll = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const { checked } = event.target;
      setAgreed(Object.fromEntries((clauses ?? []).map((clause) => [clause.clause_key, checked])));
    },
    [clauses],
  );

  const handleAcknowledge = useCallback(() => {
    if (inFlight.current || clauses === null || declarationVersionId === null) {
      return;
    }

    inFlight.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    captureDeclaration(buildCaptureDeclarationPayload(agreed, declarationVersionId))
      .then((response) => {
        if (response.status !== 'SUCCESS') {
          setSubmitError(failureMessage(response));
          return;
        }
        onAcknowledge?.(response);
      })
      .catch((submitFailure: unknown) => {
        setSubmitError(
          submitFailure instanceof ApiError ? submitFailure.message : failureMessage({}),
        );
      })
      .finally(() => {
        inFlight.current = false;
        setIsSubmitting(false);
      });
  }, [agreed, clauses, declarationVersionId, onAcknowledge]);

  return (
    <JourneyLayout
      rail={
        <Stepper activeStepId="declaration" stepStatuses={declarationStageStatuses} steps={getJourneySteps()} />
      }
    >
      <Card as="section" padding="step">
        <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
          {title}
        </h1>

        {isLoading ? (
          <div className="mt-8 flex items-center gap-3 text-note text-muted" role="status">
            <span className="flex text-primary [&>svg]:size-5 [&>svg]:animate-spin" aria-hidden="true">
              <Loader2 strokeWidth={2} />
            </span>
            {loading}
          </div>
        ) : null}

        {!isLoading && error !== null ? (
          <div className="mt-8">
            <p className="text-form text-danger" role="alert">
              {error}
            </p>
            <Button className="mt-4" onClick={handleRetry} variant="outline">
              {retry}
            </Button>
          </div>
        ) : null}

        {!isLoading && error === null && !hasClauses ? (
          <p className="mt-8 text-note text-muted" role="status">
            {empty}
          </p>
        ) : null}

        {!isLoading && error === null && hasClauses ? (
          <form className="mt-6 flex flex-col gap-3" noValidate>
            {clauses.map((clause) => (
              <Checkbox
                checked={agreed[clause.clause_key] ?? false}
                className="rounded-panel bg-surface-subtle px-5 py-4 max-xs:px-4"
                disabled={isSubmitting}
                key={clause.clause_key}
                label={clause.text}
                name={clause.clause_key}
                onChange={handleChange}
              />
            ))}

            <Checkbox
              checked={hasAgreedToAll}
              className="mt-1 [&>span:last-child]:font-medium [&>span:last-child]:text-ink"
              disabled={isSubmitting}
              label={acceptAll}
              name="accept-all"
              onChange={handleAcceptAll}
            />
          </form>
        ) : null}

        {submitError ? (
          <p className="mt-6 text-form text-danger" role="alert">
            {submitError}
          </p>
        ) : null}

        <div className="mt-10 flex justify-end gap-3 max-xs:flex-col-reverse [&>button]:min-w-32">
          <Button disabled={isSubmitting} variant="outline" onClick={onBack}>
            {actions.back}
          </Button>
          {/* Stays disabled until the clauses have loaded and every one is ticked. */}
          <Button
            disabled={isLoading || isSubmitting || !hasAgreedToAll || declarationVersionId === null}
            onClick={handleAcknowledge}
          >
            {isSubmitting ? actions.submitting : actions.acknowledge}
          </Button>
        </div>
      </Card>
    </JourneyLayout>
  );
}