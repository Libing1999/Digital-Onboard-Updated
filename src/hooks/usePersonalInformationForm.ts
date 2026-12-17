import { useCallback, useMemo, useRef, useState, type FormEvent } from 'react';

import { ApiError } from '@/services/api/client';
import {
  failureMessage,
  isCaptchaFailure,
  startApplication,
  type OnboardingSessionCodes,
} from '@/services/api/onboardingApi';
import { TEXT_FIELD_MAX_LENGTHS } from '@/services/fieldLengths';
import { personalDetailsContent } from '@/services/personalDetailsContent';
import {
  isImmediateError,
  sanitizePersonalInformationValue,
  validatePersonalInformation,
} from '@/services/personalInformationValidation';
import { submissionErrorContent } from '@/services/submissionErrorContent';
import type {
  PersonalInformationErrors,
  PersonalInformationForm,
  StartApplicationResponse,
} from '@/types';

const emptyForm: PersonalInformationForm = {
  title: '',
  fullName: '',
  mobileNumber: '',
  emailAddress: '',
  captchaAnswer: '',
};

/**
 * Truncates a value to the field's maximum length. The inputs already carry a
 * `maxLength`, but this also covers pasted, autofilled and programmatic values,
 * so the character after the limit is never accepted.
 */
const clampToMaxLength = <TField extends keyof PersonalInformationForm>(
  field: TField,
  value: PersonalInformationForm[TField],
): PersonalInformationForm[TField] => {
  const max = TEXT_FIELD_MAX_LENGTHS[field];

  if (max === undefined || typeof value !== 'string' || value.length <= max) {
    return value;
  }

  return value.slice(0, max);
};

export interface UsePersonalInformationFormOptions {
  /** Codes carried by the journey; the payload must not hard-code them. */
  sessionCodes: OnboardingSessionCodes;
  /** The CAPTCHA currently on screen; the answer is checked against it. */
  captchaId: string;
  /** Seeds the fields, e.g. when returning from the error screen. */
  initialValues?: PersonalInformationForm | null;
  /** Runs once the journey has been opened and the email code sent. */
  onSuccess?: (result: {
    values: PersonalInformationForm;
    response: StartApplicationResponse;
  }) => void;
  /** Runs when the request fails or the API answers with a non-success status. */
  onError?: (result: {
    values: PersonalInformationForm;
    message: string;
    /**
     * True when the CAPTCHA was what the service objected to, so the screen can
     * show a new puzzle instead of giving up on the application.
     */
    isCaptchaProblem: boolean;
  }) => void;
}

type TouchedFields = Partial<Record<keyof PersonalInformationForm, boolean>>;

/** Moves focus to the first field the applicant still has to fix. */
const focusFirstInvalidField = (): void => {
  requestAnimationFrame(() => {
    const invalid = document.querySelector<HTMLElement>('[aria-invalid="true"]');
    const focusable = invalid?.matches('input, select, textarea, button')
      ? invalid
      : (invalid?.querySelector<HTMLElement>('input, select, textarea, button') ?? null);

    focusable?.focus();
  });
};

export interface UsePersonalInformationFormResult {
  values: PersonalInformationForm;
  /** Only the messages the applicant should see right now. */
  errors: PersonalInformationErrors;
  /** Message from a failed request, as opposed to a field-level problem. */
  submitError: string | null;
  /** Populated once the API has opened the journey. */
  result: StartApplicationResponse | null;
  isSubmitting: boolean;
  setField: <TField extends keyof PersonalInformationForm>(
    field: TField,
    value: PersonalInformationForm[TField],
  ) => void;
  /** Call on blur (or on choosing a value) to let the field show its error. */
  markTouched: (field: keyof PersonalInformationForm) => void;
  /** Call on focus so a half-typed value is not called invalid mid-edit. */
  markFocused: (field: keyof PersonalInformationForm) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/** Form state, validation and submission for the personal information step. */
export function usePersonalInformationForm({
  sessionCodes,
  captchaId,
  initialValues,
  onSuccess,
  onError,
}: UsePersonalInformationFormOptions): UsePersonalInformationFormResult {
  const [values, setValues] = useState<PersonalInformationForm>(initialValues ?? emptyForm);
  const [touched, setTouched] = useState<TouchedFields>({});
  const [focusedField, setFocusedField] = useState<keyof PersonalInformationForm | null>(null);
  /** Once the applicant has tried to submit, every problem is worth showing. */
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<StartApplicationResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** Guards against a second POST from a double click or an Enter keypress. */
  const inFlight = useRef(false);

  /** Every problem with the current values, whether or not it is shown yet. */
  const allErrors = useMemo(() => validatePersonalInformation(values), [values]);

  /**
   * A field speaks up once it has been visited or the form has been submitted,
   * so nothing is flagged while the applicant is still working through it, and
   * a message clears the moment the value becomes valid.
   *
   * A field being typed into stays quiet while it holds something, so a
   * half-written address or name is not called invalid mid-word. Once the form
   * has been submitted every outstanding problem stays on screen.
   */
  const errors = useMemo<PersonalInformationErrors>(() => {
    const isBeingTyped = (field: keyof PersonalInformationForm): boolean => {
      if (hasSubmitted || focusedField !== field) {
        return false;
      }
      const value = values[field];
      return typeof value === 'string' && value.trim().length > 0;
    };

    return Object.fromEntries(
      Object.entries(allErrors).filter(([key, message]) => {
        const field = key as keyof PersonalInformationForm;

        // A few messages are worth showing mid-entry, so they are not held back
        // by the `isBeingTyped` pause the other fields get.
        if (isImmediateError(field, message)) {
          return true;
        }

        return (hasSubmitted || touched[field]) && !isBeingTyped(field);
      }),
    );
  }, [allErrors, focusedField, hasSubmitted, touched, values]);

  const setField = useCallback(
    <TField extends keyof PersonalInformationForm>(
      field: TField,
      value: PersonalInformationForm[TField],
    ) => {
      setValues((current) => {
        // Disallowed characters never make it into state, however they arrive.
        const cleaned = clampToMaxLength(field, sanitizePersonalInformationValue(field, value));
        const next = { ...current, [field]: cleaned };

        return next;
      });
    },
    [],
  );

  const markTouched = useCallback((field: keyof PersonalInformationForm) => {
    setFocusedField((current) => (current === field ? null : current));
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
  }, []);

  const markFocused = useCallback((field: keyof PersonalInformationForm) => {
    setFocusedField(field);
  }, []);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      // Never post twice: one request in flight, or one already accepted.
      if (inFlight.current || result) {
        return;
      }

      setSubmitError(null);
      // Reveal every outstanding problem, not just the visited fields.
      setHasSubmitted(true);

      if (Object.keys(allErrors).length > 0) {
        focusFirstInvalidField();
        return;
      }

      inFlight.current = true;
      setIsSubmitting(true);

      // Both failure paths carry the API's own wording where there is one -
      // except for a rejected CAPTCHA, which is said in our own words.
      const handleFailure = (message: string, isCaptchaProblem: boolean) => {
        setSubmitError(isCaptchaProblem ? personalDetailsContent.captcha.invalid : message);
        // Whatever went wrong, the puzzle that was submitted is spent: the
        // screen fetches another, so the old answer must not stay behind.
        setValues((current) => ({ ...current, captchaAnswer: '' }));
        onError?.({ values, message, isCaptchaProblem });
      };

      startApplication(values, sessionCodes, captchaId)
        .then((response) => {
          if (response.status !== 'SUCCESS') {
            handleFailure(
              failureMessage(response),
              isCaptchaFailure({
                ...(response.error?.code ? { code: response.error.code } : {}),
                ...(response.message ? { message: response.message } : {}),
              }),
            );
            return;
          }
          setResult(response);
          onSuccess?.({ values, response });
        })
        .catch((error: unknown) => {
          const message =
            error instanceof ApiError ? error.message : submissionErrorContent.fallbackMessage;
          handleFailure(message, error instanceof ApiError && isCaptchaFailure({ message }));
        })
        .finally(() => {
          inFlight.current = false;
          setIsSubmitting(false);
        });
    },
    [allErrors, captchaId, onError, onSuccess, result, sessionCodes, values],
  );

  return {
    values,
    errors,
    submitError,
    result,
    isSubmitting,
    setField,
    markTouched,
    markFocused,
    handleSubmit,
  };
}