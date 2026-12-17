import { Loader2, SquareArrowOutUpRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { Stepper } from '@/components/Stepper/Stepper';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { ApiError } from '@/services/api/client';
import { bindToSession, isSessionChangedError } from '@/services/authSession';
import {
  confirmAuthorizer,
  failureMessage,
  fetchApplicationReview,
  fetchAuthorizerReview,
  fetchCorporateReview,
} from '@/services/api/onboardingApi';
import { isAuthorizerJourney } from '@/services/authorizerSession';
import { getJourneySteps, reviewStageStatuses } from '@/services/onboardingJourney';
import { isCorporateJourney } from '@/services/sessionCodes';
import { ensureLookups } from '@/store/lookupStore';
import type { ReviewGroup, ReviewTable } from '@/services/reviewContent';
import { reviewContent } from '@/services/reviewContent';
import {
  buildAuthorizerReviewGroups,
  buildCorporateReviewGroups,
  buildReviewGroups,
} from '@/services/reviewMapping';
import { cx } from '@/utils/classNames';

const {
  title,
  actions,
  editLabel,
  loading,
  empty,
  failure,
  confirmFailure,
  retry,
  notes,
  table: tableLabels,
} = reviewContent;

/**
 * The sections to render, or the message to show instead. Each journey has its
 * own call and its own shape; the country list is loaded alongside, because the
 * rows name countries the service sends as codes.
 */
const loadReviewGroups = async (): Promise<ReviewGroup[] | string> => {
  if (isAuthorizerJourney()) {
    const [response] = await Promise.all([fetchAuthorizerReview(), ensureLookups()]);

    return response.status === 'SUCCESS'
      ? buildAuthorizerReviewGroups(response)
      : failureMessage(response);
  }

  if (isCorporateJourney()) {
    const [response] = await Promise.all([fetchCorporateReview(), ensureLookups()]);

    return response.status === 'SUCCESS'
      ? buildCorporateReviewGroups(response)
      : failureMessage(response);
  }

  const [response] = await Promise.all([fetchApplicationReview(), ensureLookups()]);

  return response.status === 'SUCCESS'
    ? buildReviewGroups(response.data ?? [])
    : failureMessage(response);
};

const headerCellClasses =
  'border-r border-line px-3 py-2 text-left text-note font-medium text-ink last:border-r-0';
const bodyCellClasses =
  'border-r border-line px-3 py-2 align-top text-note text-ink last:border-r-0';

/** How many table rows the review shows before "Show more" is pressed. */
const INITIAL_TABLE_ROWS = 2;

/**
 * A section shown as a table - the corporate shareholder list.
 *
 * Only the first couple of rows are shown, so one long table cannot push the
 * rest of the review off the screen; the rest unfold behind "Show more", and
 * scroll within a fixed height once there are more than a handful.
 */
function ReviewTableSection({ table }: { table: ReviewTable }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const hasMore = table.rows.length > INITIAL_TABLE_ROWS;
  const rows = isExpanded ? table.rows : table.rows.slice(0, INITIAL_TABLE_ROWS);
  const hidden = table.rows.length - INITIAL_TABLE_ROWS;

  return (
    <>
      <div
        className={cx(
          'mt-2 rounded-panel border border-line',
          // A tall list scrolls inside the panel rather than stretching it.
          isExpanded ? 'max-h-64 overflow-y-auto' : 'overflow-hidden',
        )}
      >
        <table className="w-full table-fixed border-collapse">
          <thead className="sticky top-0 bg-surface-subtle">
            <tr>
              {table.columns.map((column, columnIndex) => (
                <th
                  className={cx(headerCellClasses, columnIndex === 0 ? 'w-16' : '')}
                  key={column}
                  scope="col"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((cells, rowIndex) => (
              <tr className="border-t border-line" key={`row-${String(rowIndex)}`}>
                {cells.map((cell, cellIndex) => (
                  <td className={bodyCellClasses} key={`cell-${String(cellIndex)}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hasMore ? (
        <button
          className="mt-2 cursor-pointer border-0 bg-transparent p-0 text-note font-medium text-accent transition-colors duration-150 hover:text-primary-hover hover:underline hover:underline-offset-2"
          onClick={() => {
            setIsExpanded((current) => !current);
          }}
          type="button"
        >
          {isExpanded ? tableLabels.showLess : `${tableLabels.showMore} (${String(hidden)})`}
        </button>
      ) : null}
    </>
  );
}

export interface ReviewProps {
  /** Returns to the previous screen of the journey. */
  onBack?: () => void;
  /**
   * Confirm was pressed. On the authoriser journey this runs only once
   * `POST /authorizer/confirm` has succeeded, as that call ends their journey.
   */
  onSubmit?: () => void;
  /** Opens the screen a section was captured on, to change its answers. */
  onEdit?: (path: string) => void;
}

/**
 * Final read-back of everything captured, before the application is sent.
 *
 * The values are fetched from the service rather than assembled from the local
 * drafts, so what is confirmed is what the backend actually holds.
 */
export function Review({ onBack, onSubmit, onEdit }: ReviewProps) {
  const [groups, setGroups] = useState<ReviewGroup[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  /** Bumped by Try again; re-runs the effect below. */
  const [attempt, setAttempt] = useState(0);
  /** StrictMode mounts effects twice in development; keep the last result only. */
  const requestId = useRef(0);

  useEffect(() => {
    const current = ++requestId.current;
    setIsLoading(true);
    setError(null);

    // A reply that lands after the applicant changed is dropped, never shown.
    bindToSession()
      .run(loadReviewGroups)
      .then((result) => {
        if (current !== requestId.current) {
          return;
        }

        if (typeof result === 'string') {
          setError(result);
          return;
        }

        setGroups(result);
      })
      .catch((requestError: unknown) => {
        if (isSessionChangedError(requestError) || current !== requestId.current) {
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

  const [isConfirming, setIsConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  /**
   * The applicant goes on to the declaration; the authoriser has none, so their
   * confirm is sent from here and the journey ends once it is accepted.
   */
  const handleSubmit = useCallback(() => {
    if (!isAuthorizerJourney()) {
      onSubmit?.();
      return;
    }

    setIsConfirming(true);
    setConfirmError(null);

    confirmAuthorizer()
      .then((response) => {
        if (response.status === 'SUCCESS') {
          onSubmit?.();
          return;
        }
        setConfirmError(failureMessage(response));
      })
      .catch((requestError: unknown) => {
        setConfirmError(requestError instanceof ApiError ? requestError.message : confirmFailure);
      })
      .finally(() => {
        setIsConfirming(false);
      });
  }, [onSubmit]);

  const hasGroups = groups !== null && groups.length > 0;

  return (
    <JourneyLayout
      rail={<Stepper activeStepId="review-details" stepStatuses={reviewStageStatuses} steps={getJourneySteps()} />}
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

        {!isLoading && error === null && !hasGroups ? (
          <p className="mt-8 text-note text-muted" role="status">
            {empty}
          </p>
        ) : null}

        {!isLoading && error === null && hasGroups ? (
          <div className="mt-6 flex flex-col gap-6">
            {groups.map((group, index) => (
              <section key={`${group.title}-${String(index)}`}>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xs font-medium text-ink">{group.title}</h2>

                  {/* Basic and product details cannot be changed, so they carry no icon. */}
                  {group.editPath !== undefined ? (
                    <button
                      className="shrink-0 cursor-pointer border-0 bg-transparent p-0 text-accent transition-colors duration-150 hover:text-primary-hover [&>svg]:size-4"
                      onClick={() => {
                        onEdit?.(group.editPath as string);
                      }}
                      type="button"
                    >
                      <SquareArrowOutUpRight aria-hidden="true" />
                      <span className="sr-only">{`${editLabel} ${group.title}`}</span>
                    </button>
                  ) : null}
                </div>

                {/* The shareholder list reads as a table, not as label/value pairs. */}
                {group.table ? (
                  <ReviewTableSection table={group.table} />
                ) : (
                  /* Label on the left, captured value on the right. */
                  <dl className="mt-2 rounded-panel bg-surface-subtle px-6 py-2 max-xs:px-4">
                    {group.rows.map((row) => (
                      <div
                        className="flex gap-6 border-b border-line/70 py-3 last:border-b-0 max-md:flex-col max-md:gap-1"
                        key={row.label}
                      >
                        <dt className="w-1/2 shrink-0 text-note text-muted max-md:w-full">
                          {row.label}
                        </dt>
                        <dd
                          className={cx(
                            'min-w-0 flex-1 break-words text-note font-semibold',
                            group.readOnly ? 'text-muted' : 'text-ink',
                          )}
                        >
                          {row.value ?? ''}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </section>
            ))}
          </div>
        ) : null}

        {!isLoading && error === null && hasGroups ? (
          <div className="mt-6 space-y-3">
            {notes.map((note) => (
              <p className="text-note text-ink" key={note}>
                {note}
              </p>
            ))}
          </div>
        ) : null}

        {confirmError !== null ? (
          <p className="mt-6 text-form text-danger" role="alert">
            {confirmError}
          </p>
        ) : null}

        <div className="mt-10 flex justify-end gap-3 max-xs:flex-col-reverse [&>button]:min-w-22">
          <Button disabled={isConfirming} variant="outline" onClick={onBack}>
            {actions.back}
          </Button>
          {/* Nothing to confirm until the read-back has actually arrived. */}
          <Button disabled={isLoading || !hasGroups || isConfirming} onClick={handleSubmit}>
            {actions.submit}
          </Button>
        </div>
      </Card>
    </JourneyLayout>
  );
}