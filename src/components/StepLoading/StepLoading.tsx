import { Loader2 } from 'lucide-react';

import { Card } from '@/components/Card/Card';

export interface StepLoadingProps {
  /** The step's heading, so the screen does not jump once the form appears. */
  title: string;
  /** What is being loaded, e.g. "Loading your card details...". */
  message: string;
}

/** A journey step's card while its saved values are read back. */
export function StepLoading({ title, message }: StepLoadingProps) {
  return (
    <Card as="section" padding="step">
      <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
        {title}
      </h1>

      <div className="mt-8 flex items-center gap-3 text-note text-muted" role="status">
        <span className="flex text-primary [&>svg]:size-5 [&>svg]:animate-spin" aria-hidden="true">
          <Loader2 strokeWidth={2} />
        </span>
        {message}
      </div>
    </Card>
  );
}
