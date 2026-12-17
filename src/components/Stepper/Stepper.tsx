import { Check } from 'lucide-react';

import type { JourneyStep, StepStatus } from '@/types';
import { cx } from '@/utils/classNames';

export interface StepperProps {
  steps: readonly JourneyStep[];
  /** Id of the step the applicant is currently on. */
  activeStepId: string;
  /** Id of the active step's sub-step, if any. */
  activeSubStepId?: string;
  /**
   * Per-step overrides. Anything not listed falls back to `current` for the
   * active step and `upcoming` for the rest.
   */
  stepStatuses?: Readonly<Record<string, StepStatus>>;
  /** Accessible name of the progress rail. */
  label?: string;
  className?: string;
}

const markerColours: Record<StepStatus, string> = {
  complete: 'bg-step-done',
  'in-progress': 'bg-step-done',
  current: 'bg-primary',
  upcoming: 'bg-step',
};

/* Continuous rail on laptop and up; per-item connectors when it goes horizontal. */
const listClasses = [
  "relative m-0 list-none p-0 before:absolute before:left-[9px] before:top-5.5 before:bottom-5.5 before:w-0.5 before:bg-step-line before:content-['']",
  'max-lg:flex max-lg:items-center max-lg:before:content-none',
].join(' ');

const connectorClasses = [
  'max-lg:flex max-lg:flex-1 max-lg:items-center',
  "max-lg:after:mx-2 max-lg:after:h-0.5 max-lg:after:min-w-4 max-lg:after:flex-1 max-lg:after:bg-step-line max-lg:after:content-['']",
  // Tighter connectors on phones, so the current step's label still fits.
  'max-sm:after:mx-1 max-sm:after:min-w-3',
].join(' ');

/**
 * Journey progress rail: vertical next to the form on laptop and up, and a
 * horizontal row of markers on tablet and below.
 */
export function Stepper({
  steps,
  activeStepId,
  activeSubStepId,
  stepStatuses,
  label = 'Onboarding progress',
  className,
}: StepperProps) {
  const resolveStatus = (stepId: string): StepStatus =>
    stepStatuses?.[stepId] ?? (stepId === activeStepId ? 'current' : 'upcoming');

  return (
    <nav className={className} aria-label={label}>
      <ol className={listClasses}>
        {steps.map((step, index) => {
          const status = resolveStatus(step.id);
          const isActive = step.id === activeStepId;
          const isLast = index === steps.length - 1;

          return (
            <li
              className={cx(isLast ? 'max-lg:flex max-lg:items-center' : connectorClasses)}
              key={step.id}
              {...(isActive ? { 'aria-current': 'step' as const } : {})}
            >
              {/*
                `relative` lifts the markers above the rail line behind them;
                `shrink-0` keeps the row at its content width so the horizontal
                connector takes whatever is left.
              */}
              <div className="relative flex shrink-0 items-center gap-3 py-3 max-lg:py-0">
                <span
                  className={cx(
                    'flex size-5 shrink-0 items-center justify-center rounded-full text-note font-medium text-white [&>svg]:size-3 [&>svg]:stroke-[3]',
                    markerColours[status],
                  )}
                >
                  {status === 'complete' ? (
                    <>
                      <Check aria-hidden="true" />
                      <span className="sr-only">Completed</span>
                    </>
                  ) : (
                    <span aria-hidden="true">{index + 1}</span>
                  )}
                </span>
                <span
                  className={cx(
                    'text-xs font-medium text-ink max-lg:whitespace-nowrap',
                    // Only the current step keeps its label once the rail is horizontal,
                    // and even that gives way on the narrowest phones.
                    status === 'current' ? 'max-[22rem]:hidden' : 'max-md:hidden',
                  )}
                >
                  {step.label}
                </span>
              </div>

              {isActive && step.subSteps ? (
                <ol className="m-0 list-none p-0 max-lg:hidden">
                  {step.subSteps.map((subStep) => {
                    const isActiveSubStep = subStep.id === activeSubStepId;

                    return (
                      <li className="relative flex items-center gap-3 py-1" key={subStep.id}>
                        <span
                          className={cx(
                            "flex size-5 shrink-0 items-center justify-center before:size-1.5 before:rounded-full before:content-['']",
                            isActiveSubStep ? 'before:bg-primary' : 'before:bg-step',
                          )}
                          aria-hidden="true"
                        />
                        <span
                          className={cx(
                            'ps-2 text-note',
                            isActiveSubStep ? 'text-ink' : 'text-muted',
                          )}
                        >
                          {subStep.label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
