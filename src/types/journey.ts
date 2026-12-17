/** A sub-task shown underneath the active journey step. */
export interface JourneySubStep {
  id: string;
  label: string;
}

/** One step of the onboarding progress rail. */
export interface JourneyStep {
  id: string;
  label: string;
  subSteps?: readonly JourneySubStep[];
}

/**
 * How a step is drawn in the rail:
 * - `complete`    finished, marked with a check
 * - `in-progress` started, keeps its number
 * - `current`     the step being filled in now
 * - `upcoming`    not reached yet
 */
export type StepStatus = 'complete' | 'in-progress' | 'current' | 'upcoming';
