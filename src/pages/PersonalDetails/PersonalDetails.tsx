import { Mail, User } from 'lucide-react';
import { useCallback, useMemo } from 'react';

import { Button } from '@/components/Button/Button';
import { CaptchaField } from '@/components/CaptchaField/CaptchaField';
import { Card } from '@/components/Card/Card';
import { FormField } from '@/components/FormField/FormField';
import { PhoneField } from '@/components/PhoneField/PhoneField';
import { SelectInput } from '@/components/SelectInput/SelectInput';
import { Stepper } from '@/components/Stepper/Stepper';
import { TextInput } from '@/components/TextInput/TextInput';
import { useCaptcha } from '@/hooks/useCaptcha';
import { usePersonalInformationForm } from '@/hooks/usePersonalInformationForm';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { PERSONAL_INFORMATION_MAX_LENGTHS as maxLengths } from '@/services/fieldLengths';
import { getJourneySteps } from '@/services/onboardingJourney';
import { personalDetailsContent } from '@/services/personalDetailsContent';
import { useLookupStore } from '@/store/lookupStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import type { PersonalInformationForm, StartApplicationResponse } from '@/types';

const { heading, product, title, description, fields, actions } = personalDetailsContent;

export interface PersonalDetailsProps {
  /** Returns to the previous screen of the journey. */
  onBack?: () => void;
  /** Called with the API's confirmation message once the journey has opened. */
  onSubmitted?: (response: StartApplicationResponse) => void;
  /** Called with the API's message when the journey could not be opened. */
  onFailed?: (errorMessage: string) => void;
}

/** Step 1 of the journey: "Tell us about yourself". */
export function PersonalDetails({ onBack, onSubmitted, onFailed }: PersonalDetailsProps) {
  const productCode = useOnboardingStore((state) => state.productCode);
  const requestModeCode = useOnboardingStore((state) => state.requestModeCode);
  const startJourney = useOnboardingStore((state) => state.startJourney);
  const draft = useOnboardingStore((state) => state.personalInformationDraft);
  const saveDraft = useOnboardingStore((state) => state.savePersonalInformationDraft);
  const salutations = useLookupStore((state) => state.salutations);
  /** One puzzle at a time; a new one is fetched after every rejected attempt. */
  const captcha = useCaptcha();
  const { captchaId, isLoading: isCaptchaLoading, refresh: refreshCaptcha } = captcha;

  const sessionCodes = useMemo(
    () => ({ productCode, requestModeCode }),
    [productCode, requestModeCode],
  );

  const handleSuccess = useCallback(
    ({
      values,
      response,
    }: {
      values: PersonalInformationForm;
      response: StartApplicationResponse;
    }) => {
      // Keeps the journey id and the masked destinations for the OTP screens.
      startJourney({
        response,
        emailAddress: values.emailAddress.trim(),
        mobileNumber: values.mobileNumber,
      });
      // The complete call sends the name once both codes are accepted, so the
      // answers are kept whether or not this step went through first time.
      saveDraft(values);
      onSubmitted?.(response);
    },
    [onSubmitted, saveDraft, startJourney],
  );

  const handleError = useCallback(
    ({
      values,
      message,
      isCaptchaProblem,
    }: {
      values: PersonalInformationForm;
      message: string;
      isCaptchaProblem: boolean;
    }) => {
      // Kept so a retry starts with the same answers, here or on the error screen.
      saveDraft(values);
      // The submitted puzzle is spent whichever way the call went wrong.
      refreshCaptcha();

      // A rejected CAPTCHA is worth another go on this screen, with the new
      // image; anything else is a failure the applicant cannot act on here.
      if (isCaptchaProblem) {
        return;
      }

      onFailed?.(message);
    },
    [onFailed, refreshCaptcha, saveDraft],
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
  } = usePersonalInformationForm({
    sessionCodes,
    captchaId,
    initialValues: draft,
    onSuccess: handleSuccess,
    onError: handleError,
  });

  return (
    <JourneyLayout
      rail={
        <Stepper
          activeStepId="personal-information"
          activeSubStepId="basic-information"
          steps={getJourneySteps()}
        />
      }
    >
      <Card as="section" padding="step">
        <div>
          <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
            {heading}
          </h1>
          <p className="mt-1 text-xs leading-snug text-muted">{product}</p>
        </div>

        <div className="mt-6">
          <h2 className="text-[1.0625rem] font-semibold leading-snug text-ink">{title}</h2>
          <p className="mt-2 text-xs leading-snug text-muted">{description}</p>
        </div>

        <form className="mt-6 flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
          <FormField error={errors.title} label={fields.title.label}>
            {(control) => (
              <SelectInput
                onBlur={() => {
                  markTouched('title');
                }}
                onChange={(event) => {
                  setField('title', event.target.value);
                }}
                options={salutations}
                placeholder={fields.title.placeholder}
                value={values.title}
                {...control}
              />
            )}
          </FormField>

          <FormField
            error={errors.fullName}
            hint={fields.fullName.hint}
            label={fields.fullName.label}
          >
            {(control) => (
              <TextInput
                autoComplete="name"
                maxLength={maxLengths.fullName}
                onBlur={() => {
                  markTouched('fullName');
                }}
                onFocus={() => {
                  markFocused('fullName');
                }}
                onChange={(event) => {
                  setField('fullName', event.target.value);
                }}
                trailingIcon={<User />}
                value={values.fullName}
                {...control}
              />
            )}
          </FormField>

          <FormField error={errors.emailAddress} hint={fields.email.hint} label={fields.email.label}>
            {(control) => (
              <TextInput
                autoComplete="email"
                maxLength={maxLengths.emailAddress}
                onBlur={() => {
                  markTouched('emailAddress');
                }}
                onFocus={() => {
                  markFocused('emailAddress');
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
                autoComplete="tel-national"
                countryName={fields.mobileNumber.countryName}
                dialCode={fields.mobileNumber.dialCode}
                maxLength={maxLengths.mobileNumberLocal}
                onBlur={() => {
                  markTouched('mobileNumber');
                }}
                onFocus={() => {
                  markFocused('mobileNumber');
                }}
                onChange={(event) => {
                  setField('mobileNumber', event.target.value);
                }}
                value={values.mobileNumber}
                {...control}
              />
            )}
          </FormField>

          <CaptchaField
            captcha={captcha}
            error={errors.captchaAnswer}
            isSubmitting={isSubmitting}
            onBlur={() => {
              markTouched('captchaAnswer');
            }}
            onChange={(next) => {
              setField('captchaAnswer', next);
            }}
            value={values.captchaAnswer}
          />

          {submitError ? (
            <p
              className="mt-2 max-w-lg rounded-field border border-danger-line bg-danger-surface px-4 py-3 text-form text-danger"
              role="alert"
            >
              {submitError}
            </p>
          ) : null}

          <div className="mt-10 flex justify-end gap-3 max-xs:flex-col-reverse [&>button]:min-w-22">
            <Button disabled={isSubmitting} onClick={onBack} variant="outline">
              {actions.back}
            </Button>
            <Button disabled={isSubmitting || isCaptchaLoading || !captchaId} type="submit">
              {isSubmitting ? actions.submitting : actions.continue}
            </Button>
          </div>
        </form>
      </Card>
    </JourneyLayout>
  );
}