import { Mail, User } from 'lucide-react';
import { useCallback } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { FormField } from '@/components/FormField/FormField';
import { PhoneField } from '@/components/PhoneField/PhoneField';
import { TextInput } from '@/components/TextInput/TextInput';
import { useCaptureForm } from '@/hooks/useCaptureForm';
import { captureAuthorisedSignatory } from '@/services/api/onboardingApi';
import { authorisedSignatoryContent } from '@/services/authorisedSignatoryContent';
import {
  AUTHORISED_SIGNATORY_MAX_LENGTHS as maxLengths,
  isImmediateSignatoryError,
  sanitizeAuthorisedSignatoryValue,
  validateAuthorisedSignatory,
} from '@/services/authorisedSignatoryValidation';
import type { AuthorisedSignatoryForm } from '@/types';

const { title, description, fields, actions, failure } = authorisedSignatoryContent;

export interface AuthorisedSignatoryFieldsProps {
  /** What the fields start with: the read-back, or the defaults. */
  initialValues: AuthorisedSignatoryForm;
  /** What the service already holds; Continue skips the call while they match. */
  savedValues?: AuthorisedSignatoryForm | null | undefined;
  /** Returns to the Company IBAN & Authoriser Check. */
  onBack?: (() => void) | undefined;
  /** Runs once the service has accepted the signatory. */
  onContinue?: (() => void) | undefined;
}

/** The corporate journey's Authorized Signatory Information form. */
export function AuthorisedSignatoryFields({
  initialValues,
  savedValues,
  onBack,
  onContinue,
}: AuthorisedSignatoryFieldsProps) {
  const handleSuccess = useCallback(() => {
    onContinue?.();
  }, [onContinue]);

  const { values, errors, submitError, isSubmitting, setField, markTouched, handleSubmit } =
    useCaptureForm({
      initialValues,
      savedValues,
      validate: validateAuthorisedSignatory,
      sanitize: sanitizeAuthorisedSignatoryValue,
      isImmediateError: isImmediateSignatoryError,
      submit: captureAuthorisedSignatory,
      failurePrefix: failure,
      onSuccess: handleSuccess,
    });

  return (
    <Card as="section" padding="step">
      <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
        {title}
      </h1>

      <form
        className="mt-6"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <p className="max-w-sm text-xs leading-relaxed text-ink">{description}</p>

        <div className="mt-5 flex flex-col gap-5">
          <FormField error={errors.name} label={fields.name.label}>
            {(control) => (
              <TextInput
                autoComplete="off"
                maxLength={maxLengths.name}
                onBlur={() => {
                  markTouched('name');
                }}
                onChange={(event) => {
                  setField('name', event.target.value);
                }}
                trailingIcon={<User />}
                value={values.name}
                {...control}
              />
            )}
          </FormField>

          <FormField error={errors.emailAddress} label={fields.email.label}>
            {(control) => (
              <TextInput
                autoComplete="off"
                maxLength={maxLengths.emailAddress}
                onBlur={() => {
                  markTouched('emailAddress');
                }}
                onChange={(event) => {
                  setField('emailAddress', event.target.value);
                }}
                trailingIcon={<Mail />}
                type="email"
                value={values.emailAddress}
                {...control}
              />
            )}
          </FormField>

          <FormField error={errors.mobileNumber} label={fields.mobileNumber.label}>
            {(control) => (
              <PhoneField
                autoComplete="off"
                countryName={fields.mobileNumber.countryName}
                dialCode={fields.mobileNumber.dialCode}
                maxLength={maxLengths.mobileNumber}
                onBlur={() => {
                  markTouched('mobileNumber');
                }}
                onChange={(event) => {
                  setField('mobileNumber', event.target.value);
                }}
                value={values.mobileNumber}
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