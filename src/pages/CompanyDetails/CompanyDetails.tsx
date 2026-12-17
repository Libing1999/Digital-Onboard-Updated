import { StepLoading } from '@/components/StepLoading/StepLoading';
import { Stepper } from '@/components/Stepper/Stepper';
import { useReadBackValues } from '@/hooks/useReadBackValues';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { fetchCompanyDetails } from '@/services/api/onboardingApi';
import { companyDetailsContent } from '@/services/companyDetailsContent';
import { toCompanyDetailsForm } from '@/services/companyDetailsMapping';
import { financialStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import { companyDetailsDefaults } from '@/types/formDrafts';

import { CompanyDetailsFields } from './CompanyDetailsFields';

const { title, loading } = companyDetailsContent;

export interface CompanyDetailsProps {
  /** Returns to the previous screen of the journey. */
  onBack?: () => void;
  /** Moves on to the next screen of the journey. */
  onContinue?: () => void;
}

/**
 * Corporate journey only: the company behind the application, shown after EID
 * Details. The fields and the trade license are seeded from
 * `GET /applications/company-details` for an applicant who has already been
 * through this step.
 */
export function CompanyDetails({ onBack, onContinue }: CompanyDetailsProps) {
  const { initialValues, savedValues } = useReadBackValues({
    fetch: fetchCompanyDetails,
    toForm: toCompanyDetailsForm,
    empty: companyDetailsDefaults,
  });

  if (initialValues === null) {
    return (
      <JourneyLayout
        rail={
          <Stepper
            activeStepId="financial-details"
            activeSubStepId="company-details"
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
    <CompanyDetailsFields
      initialValues={initialValues}
      onBack={onBack}
      onContinue={onContinue}
      savedValues={savedValues}
    />
  );
}