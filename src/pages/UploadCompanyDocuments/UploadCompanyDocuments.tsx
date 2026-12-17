import { StepLoading } from '@/components/StepLoading/StepLoading';
import { Stepper } from '@/components/Stepper/Stepper';
import { useReadBackValues } from '@/hooks/useReadBackValues';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { fetchCompanyDocuments } from '@/services/api/onboardingApi';
import { companyDocumentsContent } from '@/services/companyDocumentsContent';
import { toCompanyDocumentsForm } from '@/services/companyDocumentsMapping';
import { additionalStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import { companyDocumentsDefaults } from '@/types/formDrafts';

import { UploadCompanyDocumentsFields } from './UploadCompanyDocumentsFields';

const { title, loading } = companyDocumentsContent;

export interface UploadCompanyDocumentsProps {
  /** Returns to the previous screen of the journey. */
  onBack?: () => void;
  /** Moves on to the next screen of the journey. */
  onContinue?: () => void;
}

/**
 * Corporate journey only: the company paperwork behind the application, shown
 * after Company's Business Information. The fields are seeded from
 * `GET /applications/company-documents` for an applicant who has already been
 * through this step, so each document on file shows in its upload field.
 */
export function UploadCompanyDocuments({ onBack, onContinue }: UploadCompanyDocumentsProps) {
  const { initialValues, savedValues } = useReadBackValues({
    fetch: fetchCompanyDocuments,
    toForm: toCompanyDocumentsForm,
    empty: companyDocumentsDefaults,
  });

  if (initialValues === null) {
    return (
      <JourneyLayout
        rail={
          <Stepper
            activeStepId="additional-details"
            activeSubStepId="upload-company-documents"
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
    <UploadCompanyDocumentsFields
      initialValues={initialValues}
      onBack={onBack}
      onContinue={onContinue}
      savedValues={savedValues}
    />
  );
}