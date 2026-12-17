import { Info } from 'lucide-react';
import { useCallback } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { DateInput } from '@/components/DateInput/DateInput';
import { FileUpload } from '@/components/FileUpload/FileUpload';
import { FormField } from '@/components/FormField/FormField';
import { FormSection } from '@/components/FormSection/FormSection';
import { PhoneField } from '@/components/PhoneField/PhoneField';
import { Stepper } from '@/components/Stepper/Stepper';
import { TextInput } from '@/components/TextInput/TextInput';
import { useCompanyDetailsForm } from '@/hooks/useCompanyDetailsForm';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { companyDetailsContent } from '@/services/companyDetailsContent';
import {
  COMPANY_DETAILS_MAX_LENGTHS as maxLengths,
  maxIssueDate,
  minExpiryDate,
} from '@/services/companyDetailsValidation';
import { financialStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import type { CompanyDetailsForm } from '@/types';

const { title, description, upload, fields, actions } = companyDetailsContent;

export interface CompanyDetailsFieldsProps {
  /** What the fields start with: the read-back, or the defaults. */
  initialValues: CompanyDetailsForm;
  /** What the service already holds; Continue skips the calls while they match. */
  savedValues?: CompanyDetailsForm | null | undefined;
  /** Returns to the previous screen of the journey. */
  onBack?: (() => void) | undefined;
  /** Runs once the service has accepted the company details. */
  onContinue?: (() => void) | undefined;
}

/** The corporate journey's Company Details form. */
export function CompanyDetailsFields({
  initialValues,
  savedValues,
  onBack,
  onContinue,
}: CompanyDetailsFieldsProps) {
  const handleSuccess = useCallback(() => {
    onContinue?.();
  }, [onContinue]);

  const { values, errors, submitError, isSubmitting, setField, markTouched, handleSubmit } =
    useCompanyDetailsForm({
      initialValues,
      savedValues,
      onSuccess: handleSuccess,
    });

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
      <Card as="section" padding="step">
        <div>
          <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
            {title}
          </h1>
          <p className="mt-2 text-xs leading-snug text-muted">{description}</p>
        </div>

        <form className="mt-8" noValidate onSubmit={handleSubmit}>
          <FormSection hint={upload.hint} level="minor" title={upload.heading}>
            <FormField
              error={errors.tradeLicenseDocument}
              label={upload.field.label}
              labelAdornment={<Info />}
            >
              {(control) => (
                <FileUpload
                  accept={upload.accept}
                  buttonLabel={upload.buttonLabel}
                  onBlur={() => {
                    markTouched('tradeLicenseDocument');
                  }}
                  onChange={(file) => {
                    setField('tradeLicenseDocument', file);
                  }}
                  value={values.tradeLicenseDocument}
                  {...control}
                />
              )}
            </FormField>
          </FormSection>

          <div className="mt-8 flex flex-col gap-5">
            <FormField
              error={errors.companyNameArabic}
              label={fields.companyNameArabic.label}
              optional
            >
              {(control) => (
                <TextInput
                  dir="rtl"
                  lang="ar"
                  maxLength={maxLengths.companyNameArabic}
                  onBlur={() => {
                    markTouched('companyNameArabic');
                  }}
                  onChange={(event) => {
                    setField('companyNameArabic', event.target.value);
                  }}
                  value={values.companyNameArabic}
                  {...control}
                />
              )}
            </FormField>

            <FormField error={errors.companyNameEnglish} label={fields.companyNameEnglish.label}>
              {(control) => (
                <TextInput
                  maxLength={maxLengths.companyNameEnglish}
                  onBlur={() => {
                    markTouched('companyNameEnglish');
                  }}
                  onChange={(event) => {
                    setField('companyNameEnglish', event.target.value);
                  }}
                  value={values.companyNameEnglish}
                  {...control}
                />
              )}
            </FormField>

            <FormField error={errors.tradeLicenseNumber} label={fields.tradeLicenseNumber.label}>
              {(control) => (
                <TextInput
                  maxLength={maxLengths.tradeLicenseNumber}
                  onBlur={() => {
                    markTouched('tradeLicenseNumber');
                  }}
                  onChange={(event) => {
                    setField('tradeLicenseNumber', event.target.value);
                  }}
                  value={values.tradeLicenseNumber}
                  {...control}
                />
              )}
            </FormField>

            <FormField error={errors.issueDate} label={fields.issueDate.label}>
              {(control) => (
                <DateInput
                  max={maxIssueDate()}
                  placeholder={fields.datePlaceholder}
                  onBlur={() => {
                    markTouched('issueDate');
                  }}
                  onChange={(next) => {
                    setField('issueDate', next);
                  }}
                  value={values.issueDate}
                  {...control}
                />
              )}
            </FormField>

            <FormField error={errors.expiryDate} label={fields.expiryDate.label}>
              {(control) => (
                <DateInput
                  min={minExpiryDate()}
                  placeholder={fields.datePlaceholder}
                  onBlur={() => {
                    markTouched('expiryDate');
                  }}
                  onChange={(next) => {
                    setField('expiryDate', next);
                  }}
                  value={values.expiryDate}
                  {...control}
                />
              )}
            </FormField>

            <FormField error={errors.telephoneNumber} label={fields.telephoneNumber.label}>
              {(control) => (
                <PhoneField
                  autoComplete="tel-national"
                  countryName={fields.telephoneNumber.countryName}
                  dialCode={fields.telephoneNumber.dialCode}
                  maxLength={maxLengths.telephoneNumber}
                  onBlur={() => {
                    markTouched('telephoneNumber');
                  }}
                  onChange={(event) => {
                    setField('telephoneNumber', event.target.value);
                  }}
                  value={values.telephoneNumber}
                  {...control}
                />
              )}
            </FormField>
          </div>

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
            {/* Always available, as on the other screens: pressing it with
                something missing shows every message at once. */}
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? actions.submitting : actions.continue}
            </Button>
          </div>
        </form>
      </Card>
    </JourneyLayout>
  );
}