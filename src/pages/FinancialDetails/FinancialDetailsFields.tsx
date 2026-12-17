import { useCallback, type ChangeEvent } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { FormField } from '@/components/FormField/FormField';
import { SelectInput } from '@/components/SelectInput/SelectInput';
import { Stepper } from '@/components/Stepper/Stepper';
import { useFinancialDetailsForm } from '@/hooks/useFinancialDetailsForm';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import {
  employmentStatusOptions,
  financialDetailsContent,
  isEmploymentStatusId,
  type EmploymentStatusId,
} from '@/services/financialDetailsContent';
import { financialStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import type { FinancialDetailsForm } from '@/types';

import { PensionerDependentSection } from './sections/PensionerDependentSection';
import { SalariedSection } from './sections/SalariedSection';
import { SelfEmployedSection } from './sections/SelfEmployedSection';

const { title, description, employmentStatus, actions } = financialDetailsContent;

export interface FinancialDetailsFieldsProps {
  /** What the fields start with: the read-back, or empty. */
  initialValues: FinancialDetailsForm;
  /** What the service already holds; Continue skips the calls while they match. */
  savedValues?: FinancialDetailsForm | null | undefined;
  /** Returns to the previous screen of the journey. */
  onBack?: (() => void) | undefined;
  /** Moves on to the next screen of the journey. */
  onContinue?: (() => void) | undefined;
}

/**
 * The Financial Details form. Picking an employment status reveals the matching
 * fields straight away. Continue uploads that status's documents and then posts
 * the details.
 */
export function FinancialDetailsFields({
  initialValues,
  savedValues,
  onBack,
  onContinue,
}: FinancialDetailsFieldsProps) {
  const handleSuccess = useCallback(() => {
    onContinue?.();
  }, [onContinue]);

  const { values, errors, submitError, isSubmitting, setField, markTouched, handleSubmit } =
    useFinancialDetailsForm({
      initialValues,
      savedValues,
      onSuccess: handleSuccess,
    });

  const selectedStatus = values.selectedStatus as EmploymentStatusId | '';

  const handleStatusChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const { value } = event.target;
      setField('selectedStatus', isEmploymentStatusId(value) ? value : '');
    },
    [setField],
  );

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
      {/* The card keeps its height so the actions stay put before a status is picked. */}
      <Card as="section" padding="step" className="flex min-h-124 flex-col max-md:min-h-0">
        <div>
          <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
            {title}
          </h1>
          <p className="mt-2 text-xs leading-snug text-muted">{description}</p>
        </div>

        <form className="mt-6 flex flex-col gap-5 [&>section]:mt-2" noValidate>
          <FormField error={errors.selectedStatus} label={employmentStatus.label}>
            {(control) => (
              <SelectInput
                onChange={handleStatusChange}
                options={employmentStatusOptions}
                placeholder={employmentStatus.placeholder}
                value={selectedStatus}
                {...control}
              />
            )}
          </FormField>

          {selectedStatus === 'salaried' ? (
            <SalariedSection
              errors={errors}
              markTouched={markTouched}
              setField={setField}
              values={values}
            />
          ) : null}

          {selectedStatus === 'self-employed' ? (
            <SelfEmployedSection
              errors={errors}
              markTouched={markTouched}
              setField={setField}
              values={values}
            />
          ) : null}

          {selectedStatus === 'pensioner-dependent' ? (
            <PensionerDependentSection
              errors={errors}
              markTouched={markTouched}
              setField={setField}
              values={values}
            />
          ) : null}
        </form>

        {submitError ? (
          <p className="mt-4 text-form text-danger" role="alert">
            {submitError}
          </p>
        ) : null}

        <div className="mt-auto flex justify-end gap-3 pt-10 max-xs:flex-col-reverse [&>button]:min-w-22">
          <Button disabled={isSubmitting} variant="outline" onClick={onBack}>
            {actions.back}
          </Button>
          <Button disabled={isSubmitting} onClick={handleSubmit}>
            {isSubmitting ? actions.submitting : actions.continue}
          </Button>
        </div>
      </Card>
    </JourneyLayout>
  );
}