import { Download } from 'lucide-react';
import { useCallback } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { FileUpload } from '@/components/FileUpload/FileUpload';
import { FormField } from '@/components/FormField/FormField';
import { StepLoading } from '@/components/StepLoading/StepLoading';
import { Stepper } from '@/components/Stepper/Stepper';
import { TextInput } from '@/components/TextInput/TextInput';
import { useCompanyFundingForm } from '@/hooks/useCompanyFundingForm';
import { useReadBackValues } from '@/hooks/useReadBackValues';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import {
  buildAuthorizerCaptureFundingPayload,
  captureAuthorizerFunding,
  fetchCompanyFunding,
} from '@/services/api/onboardingApi';
import { companyFundingContent } from '@/services/companyFundingContent';
import { toCompanyFundingForm } from '@/services/companyFundingMapping';
import { IBAN_LENGTH } from '@/services/companyFundingValidation';
import { additionalStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import type {
  CompanyFundingForm,
  ReviewCompanyFundingData,
  UploadedCompanyDocument,
} from '@/types';
import { companyFundingDefaults } from '@/types/formDrafts';

const { title, iban, declaration, loading, actions } = companyFundingContent;

/**
 * The authoriser is the signatory, so the declaration is always asked for:
 * the answer is fixed at "Yes", which is what makes the shared rules check it.
 */
const AS_SIGNATORY = { isAuthorisedSignatory: 'Y' } as const;

const emptyForm: CompanyFundingForm = { ...companyFundingDefaults, ...AS_SIGNATORY };

/** The applicant's funding details, as the starting point for the authoriser. */
const toAuthorizerFatcaForm = (data: ReviewCompanyFundingData): CompanyFundingForm => ({
  ...toCompanyFundingForm(data),
  ...AS_SIGNATORY,
});

/** `POST /authorizer/capture-funding`, with the declaration already uploaded. */
const saveAuthorizerFunding = (values: CompanyFundingForm, documents: UploadedCompanyDocument[]) =>
  captureAuthorizerFunding(buildAuthorizerCaptureFundingPayload(values, documents));

interface AuthorizerFatcaFieldsProps {
  initialValues: CompanyFundingForm;
  savedValues: CompanyFundingForm | null;
  onBack?: (() => void) | undefined;
  onContinue?: (() => void) | undefined;
}

/**
 * The authoriser's FATCA Declaration form, laid out as its design has it. A
 * newly attached declaration is uploaded first; nothing is sent when the
 * answers are still what the service holds.
 */
function AuthorizerFatcaFields({
  initialValues,
  savedValues,
  onBack,
  onContinue,
}: AuthorizerFatcaFieldsProps) {
  const handleSuccess = useCallback(() => {
    onContinue?.();
  }, [onContinue]);

  const { values, errors, submitError, isSubmitting, setField, markTouched, handleSubmit } =
    useCompanyFundingForm({
      initialValues,
      savedValues,
      capture: saveAuthorizerFunding,
      onSuccess: handleSuccess,
    });

  return (
    <Card as="section" padding="step">
      <form noValidate onSubmit={handleSubmit}>
        <h1 className="max-w-xs text-[1.375rem] font-medium leading-snug text-ink">
          {declaration.title}
        </h1>

        {/* Shown as a field for now: the download call is still to come. */}
        <div className="mt-4 flex max-w-72 items-start gap-3 rounded-field border border-line bg-surface px-4 py-3 text-note leading-relaxed text-accent [&>svg]:mt-0.5 [&>svg]:size-5 [&>svg]:shrink-0">
          <Download aria-hidden="true" />
          <span>{declaration.downloadLabel}</span>
        </div>

        <FormField
          className="mt-6"
          error={errors.fatcaDocument}
          hint={declaration.hint}
          label={declaration.uploadLabel}
        >
          {(control) => (
            <FileUpload
              accept={declaration.accept}
              buttonLabel={declaration.buttonLabel}
              onBlur={() => {
                markTouched('fatcaDocument');
              }}
              onChange={(file) => {
                setField('fatcaDocument', file);
              }}
              value={values.fatcaDocument}
              {...control}
            />
          )}
        </FormField>

        <h2 className="mt-8 max-w-xs text-[1.375rem] font-medium leading-snug text-ink">
          {title}
        </h2>

        <FormField className="mt-3" error={errors.fundingIban} hint={iban.hint} label={iban.label}>
          {(control) => (
            <TextInput
              autoComplete="off"
              maxLength={IBAN_LENGTH}
              onBlur={() => {
                markTouched('fundingIban');
              }}
              onChange={(event) => {
                setField('fundingIban', event.target.value);
              }}
              value={values.fundingIban}
              {...control}
            />
          )}
        </FormField>

        {submitError ? (
          <p
            className="mt-6 max-w-lg rounded-field border border-danger-line bg-danger-surface px-4 py-3 text-form text-danger"
            role="alert"
          >
            {submitError}
          </p>
        ) : null}

        <div className="mt-10 flex justify-end gap-3 max-xs:flex-col-reverse [&>button]:min-w-22">
          <Button disabled={isSubmitting} onClick={onBack} type="button" variant="outline">
            {actions.back}
          </Button>
          <Button disabled={isSubmitting} type="submit">
            {isSubmitting ? actions.submitting : actions.continue}
          </Button>
        </div>
      </form>
    </Card>
  );
}

export interface AuthorizerFatcaProps {
  /** Returns to Upload Company Documents. */
  onBack?: () => void;
  /** Moves on to the review. */
  onContinue?: () => void;
}

/**
 * Authoriser journey: the signed OECD CRS / U.S. FATCA self-certification and
 * the corporate account the card is loaded from, after the company documents.
 * Starts from what the applicant entered (`GET /applications/company-funding`),
 * which the authoriser can check and change.
 */
export function AuthorizerFatca({ onBack, onContinue }: AuthorizerFatcaProps) {
  const { initialValues, savedValues } = useReadBackValues({
    fetch: fetchCompanyFunding,
    toForm: toAuthorizerFatcaForm,
    empty: emptyForm,
  });

  return (
    <JourneyLayout
      rail={
        <Stepper
          activeStepId="additional-details"
          activeSubStepId="authorizer-fatca"
          stepStatuses={additionalStageStatuses}
          steps={getJourneySteps()}
        />
      }
    >
      {initialValues === null ? (
        <StepLoading message={loading} title={declaration.title} />
      ) : (
        <AuthorizerFatcaFields
          initialValues={initialValues}
          onBack={onBack}
          onContinue={onContinue}
          savedValues={savedValues}
        />
      )}
    </JourneyLayout>
  );
}