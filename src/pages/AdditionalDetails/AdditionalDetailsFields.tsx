import { useCallback } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { Checkbox } from '@/components/Checkbox/Checkbox';
import { ChoiceChips } from '@/components/ChoiceChips/ChoiceChips';
import { FormField } from '@/components/FormField/FormField';
import { SelectInput } from '@/components/SelectInput/SelectInput';
import { TextInput } from '@/components/TextInput/TextInput';
import { useCaptureForm } from '@/hooks/useCaptureForm';
import { captureAdditionalDetails } from '@/services/api/onboardingApi';
import { additionalDetailsContent, yesNoOptions } from '@/services/additionalDetailsContent';
import {
  REASON_FOR_NO_TIN_MAX_LENGTH,
  sanitizeAdditionalDetailsValue,
  US_TIN_LENGTH,
  validateAdditionalDetails,
} from '@/services/additionalDetailsValidation';
import { useLookupStore } from '@/store/lookupStore';
import type { AdditionalDetailsForm } from '@/types';

const { title, fields, declaration, actions, failures } = additionalDetailsContent;

export interface AdditionalDetailsFieldsProps {
  /** What the fields start with: a draft, the read-back, or the defaults. */
  initialValues: AdditionalDetailsForm;
  /** What the service already holds; Continue skips the call while they match. */
  savedValues?: AdditionalDetailsForm | null | undefined;
  /** Returns to the previous screen of the journey. */
  onBack?: (() => void) | undefined;
  /** Moves on to the next screen of the journey. */
  onContinue?: (() => void) | undefined;
}

/** The FATCA declaration form. */
export function AdditionalDetailsFields({
  initialValues,
  savedValues,
  onBack,
  onContinue,
}: AdditionalDetailsFieldsProps) {
  const nationalities = useLookupStore((state) => state.nationalities);

  const handleSuccess = useCallback(() => {
    onContinue?.();
  }, [onContinue]);

  const { values, errors, submitError, isSubmitting, setField, markTouched, handleSubmit } =
    useCaptureForm({
      initialValues,
      savedValues,
      validate: validateAdditionalDetails,
      sanitize: sanitizeAdditionalDetailsValue,
      submit: captureAdditionalDetails,
      failurePrefix: failures.capture,
      onSuccess: handleSuccess,
    });

  return (
    <Card as="section" padding="step">
      <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
        {title}
      </h1>

      <form className="mt-8 flex flex-col gap-5" noValidate>
        <ChoiceChips
          legend={fields.usPerson.label}
          name="us-person"
          onChange={(next) => {
            setField('usPerson', next);
          }}
          options={yesNoOptions}
          value={values.usPerson}
        />

        {/* A TIN is only asked for once the applicant says they are a U.S. person. */}
        {values.usPerson === 'Y' ? (
          <FormField error={errors.tinNumber} label={fields.tinNumber.label}>
            {(control) => (
              <TextInput
                inputMode="numeric"
                maxLength={US_TIN_LENGTH}
                onBlur={() => {
                  markTouched('tinNumber');
                }}
                onChange={(event) => {
                  setField('tinNumber', event.target.value);
                }}
                value={values.tinNumber}
                {...control}
              />
            )}
          </FormField>
        ) : null}

        <ChoiceChips
          legend={fields.otherTaxResidency.label}
          name="other-tax-residency"
          onChange={(next) => {
            setField('otherTaxResidency', next);
          }}
          options={yesNoOptions}
          value={values.otherTaxResidency}
        />

        {values.otherTaxResidency === 'Y' ? (
          <>
            <FormField error={errors.taxCountry} label={fields.taxCountry.label}>
              {(control) => (
                <SelectInput
                  onBlur={() => {
                    markTouched('taxCountry');
                  }}
                  onChange={(event) => {
                    setField('taxCountry', event.target.value);
                  }}
                  options={nationalities}
                  placeholder={fields.taxCountry.placeholder}
                  value={values.taxCountry}
                  {...control}
                />
              )}
            </FormField>

            <ChoiceChips
              legend={fields.otherCountryTin.label}
              name="other-country-tin"
              onChange={(next) => {
                setField('otherCountryTin', next);
              }}
              options={yesNoOptions}
              value={values.otherCountryTin}
            />

            {values.otherCountryTin === 'Y' ? (
              <FormField
                error={errors.otherCountryTinNumber}
                label={fields.otherCountryTinNumber.label}
              >
                {(control) => (
                  <TextInput
                    onBlur={() => {
                      markTouched('otherCountryTinNumber');
                    }}
                    onChange={(event) => {
                      setField('otherCountryTinNumber', event.target.value);
                    }}
                    value={values.otherCountryTinNumber}
                    {...control}
                  />
                )}
              </FormField>
            ) : null}

            {/* Answering "No" to having a TIN asks for the reason instead. */}
            {values.otherCountryTin === 'N' ? (
              <FormField
                error={errors.reasonForNoTin}
                label={fields.reasonForNoTin.label}
              >
                {(control) => (
                  <TextInput
                    maxLength={REASON_FOR_NO_TIN_MAX_LENGTH}
                    onBlur={() => {
                      markTouched('reasonForNoTin');
                    }}
                    onChange={(event) => {
                      setField('reasonForNoTin', event.target.value);
                    }}
                    value={values.reasonForNoTin}
                    {...control}
                  />
                )}
              </FormField>
            ) : null}
          </>
        ) : null}

        <div>
          <Checkbox
            checked={values.hasDeclared}
            className="mt-1 max-w-2xl"
            label={declaration}
            name="fatca-declaration"
            onChange={(event) => {
              markTouched('hasDeclared');
              setField('hasDeclared', event.target.checked);
            }}
          />
          {errors.hasDeclared ? (
            <p className="mt-2 text-form text-danger" role="alert">
              {errors.hasDeclared}
            </p>
          ) : null}
        </div>

        {submitError ? (
          <p className="text-form text-danger" role="alert">
            {submitError}
          </p>
        ) : null}

        <div className="mt-10 flex justify-end gap-3 max-xs:flex-col-reverse [&>button]:min-w-22">
          <Button disabled={isSubmitting} variant="outline" onClick={onBack}>
            {actions.back}
          </Button>
          <Button disabled={isSubmitting} onClick={handleSubmit}>
            {isSubmitting ? actions.submitting : actions.continue}
          </Button>
        </div>
      </form>
    </Card>
  );
}