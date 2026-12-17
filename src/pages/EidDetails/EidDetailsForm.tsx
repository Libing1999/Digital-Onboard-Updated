import { Info, User } from 'lucide-react';
import { useCallback } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { ChoiceChips } from '@/components/ChoiceChips/ChoiceChips';
import { DateInput } from '@/components/DateInput/DateInput';
import { FileUpload } from '@/components/FileUpload/FileUpload';
import { FormField } from '@/components/FormField/FormField';
import { FormSection } from '@/components/FormSection/FormSection';
import { MultiSelect } from '@/components/MultiSelect/MultiSelect';
import { SelectInput } from '@/components/SelectInput/SelectInput';
import { Stepper } from '@/components/Stepper/Stepper';
import { TextInput } from '@/components/TextInput/TextInput';
import { useEidDetailsForm } from '@/hooks/useEidDetailsForm';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { eidDetailsContent, yesNoOptions } from '@/services/eidDetailsContent';
import { maxDateOfBirth, minExpiryDate } from '@/services/eidDetailsValidation';
import { EID_DETAILS_MAX_LENGTHS as maxLengths } from '@/services/fieldLengths';
import { getJourneySteps, verificationStageStatuses } from '@/services/onboardingJourney';
import { genderOptions } from '@/services/referenceData';
import { useLookupStore } from '@/store/lookupStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import type { EidDetailsForm, VerifyEidResponse } from '@/types';

const { title, upload, fields, actions } = eidDetailsContent;

export interface EidDetailsFormProps {
  /** Seeds the fields, from the read-back or empty for a new application. */
  initialValues: EidDetailsForm;
  /** What the service already holds; Continue skips the calls while they match. */
  savedValues?: EidDetailsForm | null | undefined;
  /** Returns to the previous screen of the journey. */
  onBack?: (() => void) | undefined;
  /** Runs once the service has accepted the Emirates ID. */
  onContinue?: (() => void) | undefined;
}

/** The fields of the Emirates ID step, seeded with what is already held. */
export function EidDetailsForm({
  initialValues,
  savedValues,
  onBack,
  onContinue,
}: EidDetailsFormProps) {
  const setIdentityVerification = useOnboardingStore((state) => state.setIdentityVerification);
  const nationalities = useLookupStore((state) => state.nationalities);

  const handleSuccess = useCallback(
    ({ response }: { values: EidDetailsForm; response: VerifyEidResponse | null }) => {
      // Null when nothing had changed, so there is no new response to keep.
      if (response) {
        // Keeps card id, verified flag and the new stage for later screens.
        setIdentityVerification(response);
      }
      onContinue?.();
    },
    [onContinue, setIdentityVerification],
  );

  const {
    values,
    errors,
    submitError,
    isSubmitting,
    setField,
    markTouched,
    markFocused,
    handleSubmit,
  } = useEidDetailsForm({
    initialValues,
    savedValues,
    onSuccess: handleSuccess,
  });

  return (
    <JourneyLayout
      rail={
        <Stepper
          activeStepId="verification"
          activeSubStepId="eid-details"
          stepStatuses={verificationStageStatuses}
          steps={getJourneySteps()}
        />
      }
    >
      <Card as="section" padding="step">
        <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
          {title}
        </h1>

        <form className="mt-10 max-md:mt-8" noValidate onSubmit={handleSubmit}>
          <FormSection hint={upload.hint} level="minor" title={upload.heading}>
            {upload.documents.map((document) => {
              const { field } = document;

              return (
                <FormField
                  error={errors[field]}
                  key={document.id}
                  label={document.label}
                  labelAdornment={<Info />}
                >
                  {(control) => (
                    <FileUpload
                      accept={upload.accept}
                      buttonLabel={upload.buttonLabel}
                      onBlur={() => {
                        markTouched(field);
                      }}
                      onChange={(file) => {
                        setField(field, file);
                      }}
                      value={values[field]}
                      {...control}
                    />
                  )}
                </FormField>
              );
            })}
          </FormSection>

          <div className="mt-8 flex flex-col gap-5">
            <FormField error={errors.eidNumber} label={fields.eidNumber.label}>
              {(control) => (
                <TextInput
                  inputMode="numeric"
                  maxLength={maxLengths.eidNumber}
                  onBlur={() => {
                    markTouched('eidNumber');
                  }}
                  onChange={(event) => {
                    setField('eidNumber', event.target.value);
                  }}
                  // A full 15 digits would otherwise swallow every keystroke,
                  // so returning to the field offers the value for replacing.
                  onFocus={(event) => {
                    markFocused('eidNumber');
                    event.target.select();
                  }}
                  value={values.eidNumber}
                  {...control}
                />
              )}
            </FormField>

            <FormField error={errors.expiryDate} label={fields.expiryDate.label}>
              {(control) => (
                <DateInput
                  min={minExpiryDate()}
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

            <FormField error={errors.fullName} label={fields.fullName.label}>
              {(control) => (
                <TextInput
                  autoComplete="name"
                  maxLength={maxLengths.fullName}
                  onBlur={() => {
                    markTouched('fullName');
                  }}
                  onChange={(event) => {
                    setField('fullName', event.target.value);
                  }}
                  onFocus={() => {
                    markFocused('fullName');
                  }}
                  trailingIcon={<User />}
                  value={values.fullName}
                  {...control}
                />
              )}
            </FormField>

            <FormField error={errors.arabicName} label={fields.arabicName.label} optional>
              {(control) => (
                <TextInput
                  dir="rtl"
                  lang="ar"
                  maxLength={maxLengths.arabicName}
                  onBlur={() => {
                    markTouched('arabicName');
                  }}
                  onChange={(event) => {
                    setField('arabicName', event.target.value);
                  }}
                  onFocus={() => {
                    markFocused('arabicName');
                  }}
                  value={values.arabicName}
                  {...control}
                />
              )}
            </FormField>

            <FormField error={errors.dateOfBirth} label={fields.dateOfBirth.label}>
              {(control) => (
                <DateInput
                  max={maxDateOfBirth()}
                  onBlur={() => {
                    markTouched('dateOfBirth');
                  }}
                  onChange={(next) => {
                    setField('dateOfBirth', next);
                  }}
                  value={values.dateOfBirth}
                  {...control}
                />
              )}
            </FormField>

            <FormField error={errors.countryOfBirth} label={fields.countryOfBirth.label}>
              {(control) => (
                <SelectInput
                  onBlur={() => {
                    markTouched('countryOfBirth');
                  }}
                  onChange={(event) => {
                    setField('countryOfBirth', event.target.value);
                  }}
                  options={nationalities}
                  placeholder={fields.countryOfBirth.placeholder}
                  value={values.countryOfBirth}
                  {...control}
                />
              )}
            </FormField>

            <FormField error={errors.profession} label={fields.profession.label}>
              {(control) => (
                <TextInput
                  maxLength={maxLengths.profession}
                  onBlur={() => {
                    markTouched('profession');
                  }}
                  onChange={(event) => {
                    setField('profession', event.target.value);
                  }}
                  onFocus={() => {
                    markFocused('profession');
                  }}
                  value={values.profession}
                  {...control}
                />
              )}
            </FormField>

            <FormField
              error={errors.aliasName}
              label={fields.aliasName.label}
              note={fields.aliasName.note}
            >
              {(control) => (
                <TextInput
                  maxLength={maxLengths.aliasName}
                  onBlur={() => {
                    markTouched('aliasName');
                  }}
                  onChange={(event) => {
                    setField('aliasName', event.target.value);
                  }}
                  onFocus={() => {
                    markFocused('aliasName');
                  }}
                  placeholder={fields.aliasName.placeholder}
                  value={values.aliasName}
                  {...control}
                />
              )}
            </FormField>

            <ChoiceChips
              error={errors.gender}
              legend={fields.gender.label}
              name="gender"
              onChange={(gender) => {
                setField('gender', gender);
                markTouched('gender');
              }}
              options={genderOptions}
              value={values.gender}
            />

            <FormField error={errors.placeOfResidence} label={fields.placeOfResidence.label}>
              {(control) => (
                <TextInput
                  maxLength={maxLengths.placeOfResidence}
                  onBlur={() => {
                    markTouched('placeOfResidence');
                  }}
                  onChange={(event) => {
                    setField('placeOfResidence', event.target.value);
                  }}
                  onFocus={() => {
                    markFocused('placeOfResidence');
                  }}
                  value={values.placeOfResidence}
                  {...control}
                />
              )}
            </FormField>

            <ChoiceChips
              error={errors.hasDualNationality}
              legend={fields.dualNationality.label}
              name="dual-nationality"
              onChange={(answer) => {
                setField('hasDualNationality', answer);
                markTouched('hasDualNationality');
              }}
              options={yesNoOptions}
              value={values.hasDualNationality}
            />

            {values.hasDualNationality === 'Y' ? (
              <FormField
                error={errors.dualNationalityCountries}
                label={fields.dualNationalityCountries.label}
              >
                {(control) => (
                  <MultiSelect
                    label={fields.dualNationalityCountries.label}
                    onChange={(next) => {
                      setField('dualNationalityCountries', next);
                      markTouched('dualNationalityCountries');
                    }}
                    options={nationalities}
                    placeholder={fields.dualNationalityCountries.placeholder}
                    value={values.dualNationalityCountries}
                    {...control}
                  />
                )}
              </FormField>
            ) : null}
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
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? actions.submitting : actions.continue}
            </Button>
          </div>
        </form>
      </Card>
    </JourneyLayout>
  );
}