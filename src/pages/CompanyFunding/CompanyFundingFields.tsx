import { Download } from 'lucide-react';
import { useCallback } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { ChoiceChips } from '@/components/ChoiceChips/ChoiceChips';
import { FileUpload } from '@/components/FileUpload/FileUpload';
import { FormField } from '@/components/FormField/FormField';
import { TextInput } from '@/components/TextInput/TextInput';
import { useCompanyFundingForm } from '@/hooks/useCompanyFundingForm';
import { companyFundingContent, yesNoOptions } from '@/services/companyFundingContent';
import { IBAN_LENGTH, needsDeclaration } from '@/services/companyFundingValidation';
import type { CompanyFundingForm } from '@/types';

const { title, iban, signatory, declaration, actions } = companyFundingContent;

export interface CompanyFundingFieldsProps {
  /** What the fields start with: the read-back, or the defaults. */
  initialValues: CompanyFundingForm;
  /** What the service already holds; Continue skips the call while they match. */
  savedValues?: CompanyFundingForm | null | undefined;
  /** Returns to the previous screen of the journey. */
  onBack?: (() => void) | undefined;
  /**
   * Moves on once the answers are saved. Receives them, because the next screen
   * depends on whether the applicant is an authorised signatory.
   */
  onContinue?: ((values: CompanyFundingForm) => void) | undefined;
}

/** The corporate journey's Company IBAN & Authoriser Check form. */
export function CompanyFundingFields({
  initialValues,
  savedValues,
  onBack,
  onContinue,
}: CompanyFundingFieldsProps) {
  const handleSuccess = useCallback(
    ({ values: saved }: { values: CompanyFundingForm }) => {
      onContinue?.(saved);
    },
    [onContinue],
  );

  const { values, errors, submitError, isSubmitting, setField, markTouched, handleSubmit } =
    useCompanyFundingForm({
      initialValues,
      savedValues,
      onSuccess: handleSuccess,
    });

  return (
    <Card as="section" padding="step">
      <h1 className="max-w-md text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
        {title}
      </h1>

      <form className="mt-6" noValidate onSubmit={handleSubmit}>
        <FormField error={errors.fundingIban} hint={iban.hint} label={iban.label}>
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

        <section className="mt-8">
          <h2 className="max-w-md text-[1.0625rem] font-semibold leading-snug text-ink">
            {signatory.title}
          </h2>
          <p className="mt-2 max-w-md text-xs leading-snug text-muted">{signatory.description}</p>

          <ChoiceChips
            className="mt-3"
            error={errors.isAuthorisedSignatory}
            hiddenLegend
            legend={signatory.title}
            name="authorised-signatory"
            onChange={(next) => {
              setField('isAuthorisedSignatory', next);
              markTouched('isAuthorisedSignatory');
            }}
            options={yesNoOptions}
            value={values.isAuthorisedSignatory}
          />
        </section>

        {/* Only an authorised signatory signs the declaration, so everything
            below is asked for only when the answer is "Yes". */}
        {needsDeclaration(values) ? (
          <section className="mt-8">
            <h2 className="max-w-md text-[1.0625rem] font-semibold leading-snug text-ink">
              {declaration.title}
            </h2>

            {/* Not a link yet: the service is to provide the download call. */}
            <p className="mt-3 inline-flex max-w-md items-start gap-2 text-note font-medium text-accent [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0">
              <Download aria-hidden="true" />
              {declaration.downloadLabel}
            </p>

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
          </section>
        ) : null}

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