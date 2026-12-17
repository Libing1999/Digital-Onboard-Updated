import { useCallback } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { FileUpload } from '@/components/FileUpload/FileUpload';
import { FormField } from '@/components/FormField/FormField';
import { FormSection } from '@/components/FormSection/FormSection';
import { Stepper } from '@/components/Stepper/Stepper';
import { useCompanyDocumentsForm } from '@/hooks/useCompanyDocumentsForm';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import {
  companyDocumentFields,
  companyDocumentsContent,
} from '@/services/companyDocumentsContent';
import { additionalStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import type { CompanyDocumentsForm } from '@/types';

const { title, description, upload, actions } = companyDocumentsContent;

export interface UploadCompanyDocumentsFieldsProps {
  /** What the fields start with: the documents on file, or none. */
  initialValues: CompanyDocumentsForm;
  /** What the service already holds; Upload skips the calls while they match. */
  savedValues?: CompanyDocumentsForm | null | undefined;
  /** Returns to the previous screen of the journey. */
  onBack?: (() => void) | undefined;
  /** Moves on to the next screen of the journey. */
  onContinue?: (() => void) | undefined;
}

/**
 * The Upload Company Documents form. Every document but the last is required.
 * Uploads happen on submit, one call per newly attached file; a document
 * already on file keeps its id, and the ids are saved together.
 */
export function UploadCompanyDocumentsFields({
  initialValues,
  savedValues,
  onBack,
  onContinue,
}: UploadCompanyDocumentsFieldsProps) {
  const handleSuccess = useCallback(() => {
    onContinue?.();
  }, [onContinue]);

  const { values, errors, submitError, isSubmitting, setDocument, markTouched, handleSubmit } =
    useCompanyDocumentsForm({
      initialValues,
      savedValues,
      onSuccess: handleSuccess,
    });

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
      <Card as="section" padding="step">
        <div>
          <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
            {title}
          </h1>
          <p className="mt-2 text-xs leading-snug text-muted">{description}</p>
        </div>

        <form className="mt-8" noValidate onSubmit={handleSubmit}>
          <FormSection hint={upload.hint} level="minor" title={upload.heading}>
            {companyDocumentFields.map((document) => (
              <FormField
                error={errors[document.field]}
                key={document.field}
                label={document.label}
                optional={document.optional === true}
                {...(document.note ? { hint: document.note } : {})}
              >
                {(control) => (
                  <FileUpload
                    accept={upload.accept}
                    buttonLabel={upload.buttonLabel}
                    onBlur={() => {
                      markTouched(document.field);
                    }}
                    onChange={(file) => {
                      setDocument(document.field, file);
                    }}
                    value={values[document.field]}
                    {...control}
                  />
                )}
              </FormField>
            ))}
          </FormSection>

          {submitError ? (
            <p
              className="mt-6 max-w-lg rounded-field border border-danger-line bg-danger-surface px-4 py-3 text-form text-danger"
              role="alert"
            >
              {submitError}
            </p>
          ) : null}

          <div className="mt-10 flex justify-end gap-3 max-xs:flex-col-reverse [&>button]:min-w-22">
            <Button disabled={isSubmitting} variant="outline" onClick={onBack}>
              {actions.back}
            </Button>
            {/* Always available, as on the other screens: pressing it with a
                document missing shows every message at once. */}
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? actions.submitting : actions.submit}
            </Button>
          </div>
        </form>
      </Card>
    </JourneyLayout>
  );
}