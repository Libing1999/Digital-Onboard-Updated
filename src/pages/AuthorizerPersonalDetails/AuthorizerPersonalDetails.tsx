import { User } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';

import { Button } from '@/components/Button/Button';
import { CaptchaField } from '@/components/CaptchaField/CaptchaField';
import { Card } from '@/components/Card/Card';
import { ChoiceChips } from '@/components/ChoiceChips/ChoiceChips';
import { FormField } from '@/components/FormField/FormField';
import { PhoneField } from '@/components/PhoneField/PhoneField';
import { SelectInput } from '@/components/SelectInput/SelectInput';
import { Stepper } from '@/components/Stepper/Stepper';
import { TextInput } from '@/components/TextInput/TextInput';
import { useCaptcha } from '@/hooks/useCaptcha';
import { useCaptureForm } from '@/hooks/useCaptureForm';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { ApiError } from '@/services/api/client';
import { buildAuthorizerStartPayload, startAuthorizer } from '@/services/api/onboardingApi';
import { authorizerContent } from '@/services/authorizerContent';
import { getAuthorizerSession } from '@/services/authorizerSession';
import {
  AUTHORIZER_PERSONAL_INFORMATION_MAX_LENGTHS as maxLengths,
  isApproving,
  sanitizeAuthorizerPersonalInformationValue,
  validateAuthorizerPersonalInformation,
} from '@/services/authorizerPersonalInformationValidation';
import { yesNoOptions } from '@/services/companyFundingContent';
import { getAuthorizerJourneySteps } from '@/services/onboardingJourney';
import { useLookupStore } from '@/store/lookupStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import type { AuthorizerPersonalInformationForm, AuthorizerStartResponse } from '@/types';
import { authorizerPersonalInformationDefaults } from '@/types/formDrafts';

const steps = getAuthorizerJourneySteps();
const {
  heading,
  description,
  approval,
  livenessNotice,
  fields,
  actions,
  failure,
  missingApplication,
} = authorizerContent.personalInformation;

export interface AuthorizerPersonalDetailsProps {
  /** Returns to the previous screen; Back is left out while there is none. */
  onBack?: () => void;
  /**
   * Moves on once the start call has opened the journey. Receives its response,
   * whose `next_action` says which code screen comes next.
   */
  onContinue?: (response: AuthorizerStartResponse) => void;
}

/**
 * The authoriser journey's first screen, "Tell us about yourself", opened once
 * the emailed link has been accepted. The authoriser first chooses whether to
 * go ahead with the card request; the ID notice, title, name and mobile
 * number follow a "Yes".
 */
export function AuthorizerPersonalDetails({ onBack, onContinue }: AuthorizerPersonalDetailsProps) {
  const salutations = useLookupStore((state) => state.salutations);
  const startAuthorizerJourney = useOnboardingStore((state) => state.startAuthorizerJourney);
  /** The same security check, from the same API, as the applicant's screen. */
  const captcha = useCaptcha();
  const { captchaId, isLoading: isCaptchaLoading, refresh: refreshCaptcha } = captcha;
  /** The form's setter, for clearing a spent CAPTCHA answer from the submit below. */
  const clearCaptchaAnswer = useRef<() => void>(() => undefined);

  /**
   * Opens the journey. A puzzle is good for one attempt, so whenever the call
   * does not go through - a wrong answer or anything else - a new one is
   * fetched and the old answer cleared, as on the applicant's screen.
   */
  const submit = useCallback(
    async (values: AuthorizerPersonalInformationForm): Promise<AuthorizerStartResponse> => {
      // Both come from the consume-link call that accepted the emailed link.
      const session = getAuthorizerSession();
      const applicationId = session?.applicationId;
      const journeyId = session?.journeyId;
      if (applicationId === null || applicationId === undefined || !journeyId) {
        throw new ApiError(missingApplication, 0);
      }

      const spent = () => {
        refreshCaptcha();
        clearCaptchaAnswer.current();
      };

      try {
        const response = await startAuthorizer(
          buildAuthorizerStartPayload(values, applicationId, journeyId, captchaId),
        );
        if (response.status !== 'SUCCESS') {
          spent();
        }
        return response;
      } catch (error) {
        spent();
        throw error;
      }
    },
    [captchaId, refreshCaptcha],
  );

  const handleSuccess = useCallback(
    ({
      values,
      response,
    }: {
      values: AuthorizerPersonalInformationForm;
      response: AuthorizerStartResponse | null;
    }) => {
      if (!response) {
        return;
      }
      // Kept for the complete call once both codes are accepted.
      startAuthorizerJourney({ response, values });
      onContinue?.(response);
    },
    [onContinue, startAuthorizerJourney],
  );

  const { values, errors, submitError, isSubmitting, setField, markTouched, handleSubmit } =
    useCaptureForm({
      initialValues: authorizerPersonalInformationDefaults,
      validate: validateAuthorizerPersonalInformation,
      sanitize: sanitizeAuthorizerPersonalInformationValue,
      submit,
      failurePrefix: failure,
      onSuccess: handleSuccess,
    });

  useEffect(() => {
    clearCaptchaAnswer.current = () => {
      setField('captchaAnswer', '');
    };
  }, [setField]);

  return (
    <JourneyLayout
      rail={
        <Stepper
          activeStepId="personal-information"
          activeSubStepId="basic-information"
          steps={steps}
        />
      }
    >
      <Card as="section" padding="step">
        <div>
          <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
            {heading}
          </h1>
          <p className="mt-1 text-xs leading-snug text-muted">{description}</p>
        </div>

        <form
          className="mt-6"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}
        >
          <h2 className="text-[1.0625rem] font-medium leading-snug text-ink">{approval.question}</h2>
          <p className="mt-2 text-xs leading-snug text-ink">{approval.prompt}</p>
          <ChoiceChips
            className="mt-3"
            error={errors.approval}
            hiddenLegend
            legend={approval.question}
            name="authorizer-approval"
            onChange={(next) => {
              setField('approval', next);
              markTouched('approval');
            }}
            options={yesNoOptions}
            value={values.approval}
          />

          {/* The ID notice and the details are only needed to go ahead. */}
          {isApproving(values) ? (
            <>
              <p className="mt-8 max-w-xs text-[1.0625rem] font-medium leading-relaxed text-ink">
                {livenessNotice}
              </p>

              <div className="mt-8 flex flex-col gap-5">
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
                      onChange={(event) => {
                        setField('fullName', event.target.value);
                      }}
                      trailingIcon={<User />}
                      value={values.fullName}
                      {...control}
                    />
                  )}
                </FormField>

                <FormField
                  error={errors.mobileNumber}
                  hint={fields.mobileNumber.hint}
                  label={fields.mobileNumber.label}
                >
                  {(control) => (
                    <PhoneField
                      autoComplete="tel-national"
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
            </>
          ) : null}

          {/* Shown whichever way the authoriser answers: the call needs it either way. */}
          <div className="mt-5">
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
            {onBack ? (
              <Button disabled={isSubmitting} onClick={onBack} type="button" variant="outline">
                {actions.back}
              </Button>
            ) : null}
            {/* As on the applicant's screen: nothing to send until a CAPTCHA is in. */}
            <Button disabled={isSubmitting || isCaptchaLoading || !captchaId} type="submit">
              {isSubmitting ? actions.submitting : actions.continue}
            </Button>
          </div>
        </form>
      </Card>
    </JourneyLayout>
  );
}