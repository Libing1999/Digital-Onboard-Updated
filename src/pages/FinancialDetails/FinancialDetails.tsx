import { StepLoading } from '@/components/StepLoading/StepLoading';
import { Stepper } from '@/components/Stepper/Stepper';
import { useReadBackValues } from '@/hooks/useReadBackValues';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { fetchFinancialDetails } from '@/services/api/onboardingApi';
import { financialDetailsContent } from '@/services/financialDetailsContent';
import { toFinancialDetailsForm } from '@/services/financialDetailsMapping';
import { financialStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import { financialDetailsDefaults } from '@/types/formDrafts';

import { FinancialDetailsFields } from './FinancialDetailsFields';

const { title, loading } = financialDetailsContent;

export interface FinancialDetailsProps {
  /** Returns to the previous screen of the journey. */
  onBack?: () => void;
  /** Moves on to the next screen of the journey. */
  onContinue?: () => void;
}

/**
 * Step 4: employment status and the details that go with it. The fields are
 * seeded from `GET /applications/financial-details` for an applicant who has
 * already been through this step - salaried, self employed or pensioner &
 * dependent, whichever they chose.
 */
export function FinancialDetails({ onBack, onContinue }: FinancialDetailsProps) {
  // Read back on every visit, documents included, so Back shows what the
  // service holds rather than anything kept in the browser.
  const { initialValues, savedValues } = useReadBackValues({
    fetch: fetchFinancialDetails,
    toForm: toFinancialDetailsForm,
    empty: financialDetailsDefaults,
  });

  if (initialValues === null) {
    return (
      <JourneyLayout
        rail={
          <Stepper
            activeStepId="financial-details"
            activeSubStepId="employment-status"
            stepStatuses={financialStageStatuses}
            steps={getJourneySteps()}
          />
        }
      >
        <StepLoading message={loading} title={title} />
      </JourneyLayout>
    );
  }

  return (
    <FinancialDetailsFields
      initialValues={initialValues}
      onBack={onBack}
      onContinue={onContinue}
      savedValues={savedValues}
    />
  );
}