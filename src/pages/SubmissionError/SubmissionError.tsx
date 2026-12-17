import { TriangleAlert } from 'lucide-react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { Container } from '@/components/Container/Container';
import { submissionErrorContent } from '@/services/submissionErrorContent';

export interface SubmissionErrorProps {
  /** Message returned by the API; falls back to a generic line when absent. */
  message?: string;
  /** Returns to the form so the applicant can submit again. */
  onRetry?: () => void;
}

/** Shown when the application could not be created. Mirrors the success screen. */
export function SubmissionError({ message, onRetry }: SubmissionErrorProps) {
  return (
    <Container className="flex flex-1 items-center justify-center py-10">
      <Card
        as="section"
        padding="none"
        className="flex w-full max-w-104 flex-col items-center rounded-panel px-8 pb-12 pt-12 text-center max-md:px-6 max-md:py-10"
      >
        <span
          className="flex size-11 items-center justify-center rounded-full bg-danger-surface text-danger [&>svg]:size-6"
          aria-hidden="true"
        >
          <TriangleAlert strokeWidth={1.75} />
        </span>

        <h1 className="mt-6 text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
          {submissionErrorContent.title}
        </h1>

        {/* The API decides what this says. */}
        <p className="mt-3 max-w-88 text-note leading-relaxed text-muted" role="alert">
          {message ?? submissionErrorContent.fallbackMessage}
        </p>

        <Button className="mt-8" onClick={onRetry}>
          {submissionErrorContent.retryLabel}
        </Button>
      </Card>
    </Container>
  );
}
