import { useCallback, useMemo, useRef, useState } from 'react';

import { ApiError } from '@/services/api/client';
import { bindToSession, isSessionChangedError } from '@/services/authSession';
import { failureMessage } from '@/services/api/onboardingApi';
import { isSameFormValues } from '@/utils/formState';

/** The envelope every capture call answers with. */
interface CaptureResponse {
  status: 'SUCCESS' | 'FAILED';
  message?: string;
  error?: { message?: string };
}

type FormErrors<TForm> = Partial<Record<keyof TForm, string>>;

/** Moves focus to the first field still to be fixed. */
const focusFirstInvalidField = (): void => {
  requestAnimationFrame(() => {
    const invalid = document.querySelector<HTMLElement>('[aria-invalid="true"]');
    const focusable = invalid?.matches('input, select, textarea, button')
      ? invalid
      : (invalid?.querySelector<HTMLElement>('input, select, textarea, button') ?? null);

    focusable?.focus();
  });
};

export interface UseCaptureFormOptions<TForm, TResponse extends CaptureResponse> {
  /** Seeds the fields, e.g. when returning to the screen with Back. */
  initialValues: TForm;
  /**
   * What the service already holds, from the read-back. Continue skips the
   * call while the values still match it; leave it out to always post.
   */
  savedValues?: TForm | null | undefined;
  /** Returns one message per invalid field; an empty object means valid. */
  validate: (values: TForm) => FormErrors<TForm>;
  /** Strips characters a field cannot contain, before the value is stored. */
  sanitize?: <TField extends keyof TForm>(field: TField, value: TForm[TField]) => TForm[TField];
  /**
   * Messages worth showing as soon as they apply, before the field is left -
   * e.g. a mobile number that does not start with 5.
   */
  isImmediateError?: (field: keyof TForm, message: string) => boolean;
  /** The call Continue makes once everything is valid. */
  submit: (values: TForm) => Promise<TResponse>;
  /** Prefixes the error line, naming what failed. */
  failurePrefix: string;
  /**
   * Runs once the values are saved. `response` is null when nothing had been
   * changed, so no call was needed.
   */
  onSuccess?: (result: { values: TForm; response: TResponse | null }) => void;
}

export interface UseCaptureFormResult<TForm> {
  values: TForm;
  /** Only the messages the applicant should see right now. */
  errors: FormErrors<TForm>;
  /** Message from a failed call, naming the step that failed. */
  submitError: string | null;
  isSubmitting: boolean;
  setField: <TField extends keyof TForm>(field: TField, value: TForm[TField]) => void;
  markTouched: (field: keyof TForm) => void;
  handleSubmit: () => void;
}

/**
 * Form state, validation and one submit call - the shape the later journey
 * steps share once their documents have already been dealt with.
 *
 * Errors stay hidden until a field is left or Continue is pressed, so nothing
 * is flagged before the applicant has had a chance to answer.
 */
export function useCaptureForm<TForm extends object, TResponse extends CaptureResponse>({
  initialValues,
  savedValues,
  validate,
  sanitize,
  isImmediateError,
  submit,
  failurePrefix,
  onSuccess,
}: UseCaptureFormOptions<TForm, TResponse>): UseCaptureFormResult<TForm> {
  const [values, setValues] = useState<TForm>(initialValues);
  const [touched, setTouched] = useState<Partial<Record<keyof TForm, boolean>>>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** Blocks a second POST while one is in flight. */
  const inFlight = useRef(false);

  const allErrors = useMemo(() => validate(values), [validate, values]);

  const errors = useMemo<FormErrors<TForm>>(
    () =>
      Object.fromEntries(
        Object.entries(allErrors).filter(
          ([key, message]) =>
            hasSubmitted ||
            touched[key as keyof TForm] ||
            isImmediateError?.(key as keyof TForm, String(message)) === true,
        ),
      ) as FormErrors<TForm>,
    [allErrors, hasSubmitted, isImmediateError, touched],
  );

  const setField = useCallback(
    <TField extends keyof TForm>(field: TField, value: TForm[TField]) => {
      setValues((current) => ({
        ...current,
        [field]: sanitize ? sanitize(field, value) : value,
      }));
    },
    [sanitize],
  );

  const markTouched = useCallback((field: keyof TForm) => {
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
  }, []);

  const handleSubmit = useCallback(() => {
    setHasSubmitted(true);
    setSubmitError(null);

    if (inFlight.current) {
      return;
    }

    if (Object.keys(allErrors).length > 0) {
      focusFirstInvalidField();
      return;
    }

    // Nothing has changed since the service saved these answers, so Continue
    // moves on instead of posting the same values again.
    if (savedValues && isSameFormValues(values, savedValues)) {
      onSuccess?.({ values, response: null });
      return;
    }

    inFlight.current = true;
    setIsSubmitting(true);

    const session = bindToSession();

    session
      .run(() => submit(values))
      .then((response) => {
        if (response.status !== 'SUCCESS') {
          setSubmitError(`${failurePrefix} ${failureMessage(response)}`);
          return;
        }
        onSuccess?.({ values, response });
      })
      .catch((error: unknown) => {
        if (isSessionChangedError(error)) {
          return;
        }
        const detail = error instanceof ApiError ? error.message : 'Please try again.';
        setSubmitError(`${failurePrefix} ${detail}`);
      })
      .finally(() => {
        inFlight.current = false;
        setIsSubmitting(false);
      });
  }, [allErrors, failurePrefix, onSuccess, savedValues, submit, values]);

  return {
    values,
    errors,
    submitError,
    isSubmitting,
    setField,
    markTouched,
    handleSubmit,
  };
}