import { StepLoading } from '@/components/StepLoading/StepLoading';
import { Stepper } from '@/components/Stepper/Stepper';
import { useReadBackValues } from '@/hooks/useReadBackValues';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { fetchAuthorisedSignatory } from '@/services/api/onboardingApi';
import { authorisedSignatoryContent } from '@/services/authorisedSignatoryContent';
import { toAuthorisedSignatoryForm } from '@/services/authorisedSignatoryMapping';
import { additionalStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import { authorisedSignatoryDefaults } from '@/types/formDrafts';

import { AuthorisedSignatoryFields } from './AuthorisedSignatoryFields';

const { title, loading } = authorisedSignatoryContent;

export interface AuthorisedSignatoryProps {
  /** Returns to the Company IBAN & Authoriser Check. */
  onBack?: () => void;
  /** Moves on to the review. */
  onContinue?: () => void;
}

/**
 * Corporate journey only: the company's authorised signatory, who receives the
 * application by email to complete and approve it. Shown after the Company
 * IBAN & Authoriser Check when the applicant is not a signatory themselves.
 * The fields are seeded from `GET /applications/authorizer-details` for an
 * applicant who has already been through this step.
 */
export function AuthorisedSignatory({ onBack, onContinue }: AuthorisedSignatoryProps) {
  const { initialValues, savedValues } = useReadBackValues({
    fetch: fetchAuthorisedSignatory,
    toForm: toAuthorisedSignatoryForm,
    empty: authorisedSignatoryDefaults,
  });

  return (
    <JourneyLayout
      rail={
        <Stepper
          activeStepId="additional-details"
          stepStatuses={additionalStageStatuses}
          steps={getJourneySteps()}
        />
      }
    >
      {initialValues === null ? (
        <StepLoading message={loading} title={title} />
      ) : (
        <AuthorisedSignatoryFields
          initialValues={initialValues}
          onBack={onBack}
          onContinue={onContinue}
          savedValues={savedValues}
        />
      )}
    </JourneyLayout>
  );
}