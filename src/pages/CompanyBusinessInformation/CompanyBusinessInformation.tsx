import { StepLoading } from '@/components/StepLoading/StepLoading';
import { Stepper } from '@/components/Stepper/Stepper';
import { useReadBackValues } from '@/hooks/useReadBackValues';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { fetchCompanyBusinessInformation } from '@/services/api/onboardingApi';
import { companyBusinessInformationContent } from '@/services/companyBusinessInformationContent';
import { toCompanyBusinessInformationForm } from '@/services/companyBusinessInformationMapping';
import { additionalStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import { ensureLookups } from '@/store/lookupStore';
import { companyBusinessInformationDefaults } from '@/types/formDrafts';

import { CompanyBusinessInformationFields } from './CompanyBusinessInformationFields';

const { title, loading } = companyBusinessInformationContent;

/** Nationalities fill the table's dropdowns, so the list loads alongside. */
const fetchWithLookups = async () => {
  const [response] = await Promise.all([fetchCompanyBusinessInformation(), ensureLookups()]);
  return response;
};

export interface CompanyBusinessInformationProps {
  /** Returns to the previous screen of the journey. */
  onBack?: () => void;
  /** Moves on to the next screen of the journey. */
  onContinue?: () => void;
}

/**
 * Corporate journey only: the holding-company answer and the owners or
 * shareholders behind the application, shown after Company Details. Seeded
 * from `GET /applications/company-business` for an applicant who has already
 * been through this step.
 */
export function CompanyBusinessInformation({
  onBack,
  onContinue,
}: CompanyBusinessInformationProps) {
  const { initialValues, savedValues } = useReadBackValues({
    fetch: fetchWithLookups,
    toForm: toCompanyBusinessInformationForm,
    empty: companyBusinessInformationDefaults,
  });

  if (initialValues === null) {
    return (
      <JourneyLayout
        rail={
          <Stepper
            activeStepId="additional-details"
            activeSubStepId="company-business-information"
            stepStatuses={additionalStageStatuses}
            steps={getJourneySteps()}
          />
        }
      >
        <StepLoading message={loading} title={title} />
      </JourneyLayout>
    );
  }

  return (
    <CompanyBusinessInformationFields
      initialValues={initialValues}
      onBack={onBack}
      onContinue={onContinue}
      savedValues={savedValues}
    />
  );
}