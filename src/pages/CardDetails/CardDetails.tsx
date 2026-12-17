import { StepLoading } from '@/components/StepLoading/StepLoading';
import { Stepper } from '@/components/Stepper/Stepper';
import { useReadBackValues } from '@/hooks/useReadBackValues';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { fetchCardDetails } from '@/services/api/onboardingApi';
import { cardDetailsContent } from '@/services/cardDetailsContent';
import { toCardDetailsForm } from '@/services/cardDetailsMapping';
import { additionalStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import { cardDetailsDefaults } from '@/types/formDrafts';

import { CardDetailsFields } from './CardDetailsFields';

const { title, loading } = cardDetailsContent;

export interface CardDetailsProps {
  /** Returns to the previous screen of the journey. */
  onBack?: () => void;
  /** Moves on to the next screen of the journey. */
  onContinue?: () => void;
}

/**
 * Additional Details / Card Details & Address. The fields are seeded from
 * `GET /applications/card-details` for an applicant who has already been
 * through this step.
 */
export function CardDetails({ onBack, onContinue }: CardDetailsProps) {
  const { initialValues, savedValues } = useReadBackValues({
    fetch: fetchCardDetails,
    toForm: toCardDetailsForm,
    empty: cardDetailsDefaults,
  });

  return (
    <JourneyLayout
      rail={
        <Stepper
          activeStepId="additional-details"
          activeSubStepId="card-details-address"
          stepStatuses={additionalStageStatuses}
          steps={getJourneySteps()}
        />
      }
    >
      {initialValues === null ? (
        <StepLoading message={loading} title={title} />
      ) : (
        <CardDetailsFields
          initialValues={initialValues}
          onBack={onBack}
          onContinue={onContinue}
          savedValues={savedValues}
        />
      )}
    </JourneyLayout>
  );
}