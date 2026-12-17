import { StepLoading } from '@/components/StepLoading/StepLoading';
import { Stepper } from '@/components/Stepper/Stepper';
import { useReadBackValues } from '@/hooks/useReadBackValues';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { additionalDetailsContent } from '@/services/additionalDetailsContent';
import { toAdditionalDetailsForm } from '@/services/additionalDetailsMapping';
import { fetchAdditionalDetails } from '@/services/api/onboardingApi';
import { additionalStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import { ensureLookups } from '@/store/lookupStore';
import { additionalDetailsDefaults } from '@/types/formDrafts';

import { AdditionalDetailsFields } from './AdditionalDetailsFields';

const { title, loading } = additionalDetailsContent;

/** The saved tax country is matched against the nationality list, so both load first. */
const fetchWithLookups = async () => {
  const [response] = await Promise.all([fetchAdditionalDetails(), ensureLookups()]);
  return response;
};

export interface AdditionalDetailsProps {
  /** Returns to the previous screen of the journey. */
  onBack?: () => void;
  /** Moves on to the next screen of the journey. */
  onContinue?: () => void;
}

/**
 * Step 5 of the journey: the FATCA declaration. The answers are seeded from
 * `GET /applications/additional-details` for an applicant who has already been
 * through this step.
 */
export function AdditionalDetails({ onBack, onContinue }: AdditionalDetailsProps) {
  const { initialValues, savedValues } = useReadBackValues({
    fetch: fetchWithLookups,
    toForm: toAdditionalDetailsForm,
    empty: additionalDetailsDefaults,
  });

  return (
    <JourneyLayout
      rail={
        <Stepper
          activeStepId="additional-details"
          activeSubStepId="fatca-declaration"
          stepStatuses={additionalStageStatuses}
          steps={getJourneySteps()}
        />
      }
    >
      {initialValues === null ? (
        <StepLoading message={loading} title={title} />
      ) : (
        <AdditionalDetailsFields
          initialValues={initialValues}
          savedValues={savedValues}
          onBack={onBack}
          onContinue={onContinue}
        />
      )}
    </JourneyLayout>
  );
}