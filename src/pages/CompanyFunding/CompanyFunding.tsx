import { StepLoading } from '@/components/StepLoading/StepLoading';
import { Stepper } from '@/components/Stepper/Stepper';
import { useReadBackValues } from '@/hooks/useReadBackValues';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { fetchCompanyFunding } from '@/services/api/onboardingApi';
import { companyFundingContent } from '@/services/companyFundingContent';
import { toCompanyFundingForm } from '@/services/companyFundingMapping';
import { additionalStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import type { CompanyFundingForm } from '@/types';
import { companyFundingDefaults } from '@/types/formDrafts';

import { CompanyFundingFields } from './CompanyFundingFields';

const { title, loading } = companyFundingContent;

export interface CompanyFundingProps {
  /** Returns to the previous screen of the journey. */
  onBack?: () => void;
  /**
   * Moves on once the answers are saved. Receives them, because the next screen
   * depends on whether the applicant is an authorised signatory.
   */
  onContinue?: (values: CompanyFundingForm) => void;
}

/**
 * Corporate journey only: the funding account the card is loaded from, whether
 * the applicant is an authorised signatory, and the signed OECD CRS / FATCA
 * self-certification. Shown after Card Details.
 */
export function CompanyFunding({ onBack, onContinue }: CompanyFundingProps) {
  const { initialValues, savedValues } = useReadBackValues({
    fetch: fetchCompanyFunding,
    toForm: toCompanyFundingForm,
    empty: companyFundingDefaults,
  });

  return (
    <JourneyLayout
      rail={
        <Stepper
          activeStepId="additional-details"
          activeSubStepId="company-iban-authoriser"
          stepStatuses={additionalStageStatuses}
          steps={getJourneySteps()}
        />
      }
    >
      {initialValues === null ? (
        <StepLoading message={loading} title={title} />
      ) : (
        <CompanyFundingFields
          initialValues={initialValues}
          onBack={onBack}
          onContinue={onContinue}
          savedValues={savedValues}
        />
      )}
    </JourneyLayout>
  );
}