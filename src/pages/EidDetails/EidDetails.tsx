import { StepLoading } from '@/components/StepLoading/StepLoading';
import { Stepper } from '@/components/Stepper/Stepper';
import { useReadBackValues } from '@/hooks/useReadBackValues';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import {
  fetchAuthorizerVerification,
  fetchVerificationDetails,
} from '@/services/api/onboardingApi';
import { isAuthorizerJourney } from '@/services/authorizerSession';
import { eidDetailsContent } from '@/services/eidDetailsContent';
import {
  emptyEidDetails,
  toAuthorizerEidDetailsForm,
  toEidDetailsForm,
} from '@/services/eidDetailsMapping';
import { getJourneySteps, verificationStageStatuses } from '@/services/onboardingJourney';
import type { EidDetailsForm } from '@/types';

import { EidDetailsForm as EidDetailsFields } from './EidDetailsForm';

const { title, loading } = eidDetailsContent;

/**
 * What the service holds, already as form values: the authoriser's own
 * Emirates ID on the authoriser journey, otherwise the applicant's.
 */
const fetchEidDetails = async (): Promise<{ status: string; data?: EidDetailsForm }> => {
  if (isAuthorizerJourney()) {
    const { status, data } = await fetchAuthorizerVerification();
    return data ? { status, data: toAuthorizerEidDetailsForm(data) } : { status };
  }

  const { status, data } = await fetchVerificationDetails();
  return data ? { status, data: toEidDetailsForm(data) } : { status };
};

const asIs = (values: EidDetailsForm): EidDetailsForm => values;

export interface EidDetailsProps {
  /** Returns to the previous screen of the journey. */
  onBack?: () => void;
  /** Runs once the service has accepted the Emirates ID. */
  onContinue?: () => void;
}

/**
 * Verification / EID Details: capture the Emirates ID.
 *
 * The fields are read back from `GET /applications/verification` (the
 * authoriser's from `GET /authorizer/verification`) on every visit, documents
 * included, so Back always shows what the service holds.
 */
export function EidDetails({ onBack, onContinue }: EidDetailsProps) {
  const { initialValues, savedValues } = useReadBackValues({
    fetch: fetchEidDetails,
    toForm: asIs,
    empty: emptyEidDetails,
  });

  if (initialValues === null) {
    return (
      <JourneyLayout
        rail={
          <Stepper
            activeStepId="verification"
            activeSubStepId="eid-details"
            stepStatuses={verificationStageStatuses}
            steps={getJourneySteps()}
          />
        }
      >
        <StepLoading message={loading} title={title} />
      </JourneyLayout>
    );
  }

  return (
    <EidDetailsFields
      initialValues={initialValues}
      onBack={onBack}
      onContinue={onContinue}
      savedValues={savedValues}
    />
  );
}