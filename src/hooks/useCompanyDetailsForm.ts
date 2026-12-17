import { useCallback, useMemo, useRef, useState, type FormEvent } from 'react';

import { ApiError } from '@/services/api/client';
import { bindToSession, isSessionChangedError } from '@/services/authSession';
import { savedDocumentFor } from '@/utils/files';
import { isSameFormValues } from '@/utils/formState';
import {
  buildCaptureCompanyDetailsPayload,
  captureCompanyDetails,
  failureMessage,
  toSavedDocument,
  toUploadedDocument,
  uploadDocument,
} from '@/services/api/onboardingApi';
import { companyDetailsContent } from '@/services/companyDetailsContent';
import {
  sanitizeCompanyDetailsValue,
  validateCompanyDetails,
} from '@/services/companyDetailsValidation';
import type {
  CaptureCompanyDetailsResponse,
  CompanyDetailsErrors,
  CompanyDetailsForm,
  UploadedCompanyDocument,
} from '@/types';

const { failures } = companyDetailsContent;

type TouchedFields = Partial<Record<keyof CompanyDetailsForm, boolean>>;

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

/** Prefixes the step that failed to whatever the service said went wrong. */
const describeFailure = (step: string, error: unknown, fallback: string): string => {
  const detail = error instanceof ApiError ? error.message : fallback;
  return `${step} ${detail}`;
};

export interface UseCompanyDetailsFormOptions {
  /** Seeds the fields, from the read-back or empty for a new application. */
  initialValues: CompanyDetailsForm;
  /**
   * What the service already holds. Continue skips the upload and the call
   * while the values still match it; leave it out to always post.
   */
  savedValues?: CompanyDetailsForm | null | undefined;
  /**
   * Runs once the details are saved. `response` is null when nothing had been
   * changed, so no call was needed.
   */
  onSuccess?: (result: {
    values: CompanyDetailsForm;
    response: CaptureCompanyDetailsResponse | null;
  }) => void;
}

export interface UseCompanyDetailsFormResult {
  values: CompanyDetailsForm;
  /** Only the messages the applicant should see right now. */
  errors: CompanyDetailsErrors;
  /** Message from a failed call, naming the step that failed. */
  submitError: string | null;
  isSubmitting: boolean;
  /** False while anything is still missing, so Continue stays disabled. */
  isValid: boolean;
  setField: <TField extends keyof CompanyDetailsForm>(
    field: TField,
    value: CompanyDetailsForm[TField],
  ) => void;
  markTouched: (field: keyof CompanyDetailsForm) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/**
 * Form state, validation and submission for the corporate Company Details step.
 *
 * Continue uploads the trade license and then posts the details with the id the
 * upload returned; the first failure stops the rest.
 */
export function useCompanyDetailsForm({
  initialValues,
  savedValues,
  onSuccess,
}: UseCompanyDetailsFormOptions): UseCompanyDetailsFormResult {
  const [values, setValues] = useState<CompanyDetailsForm>(initialValues);
  const [touched, setTouched] = useState<TouchedFields>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** Blocks a second run while the sequence is in flight. */
  const inFlight = useRef(false);

  const allErrors = useMemo(() => validateCompanyDetails(values), [values]);

  const errors = useMemo<CompanyDetailsErrors>(
    () =>
      Object.fromEntries(
        Object.entries(allErrors).filter(
          ([key]) => hasSubmitted || touched[key as keyof CompanyDetailsForm],
        ),
      ),
    [allErrors, hasSubmitted, touched],
  );

  const setField = useCallback(
    <TField extends keyof CompanyDetailsForm>(
      field: TField,
      value: CompanyDetailsForm[TField],
    ) => {
      setValues((current) => ({
        ...current,
        [field]: sanitizeCompanyDetailsValue(field, value),
      }));
    },
    [],
  );

  const markTouched = useCallback((field: keyof CompanyDetailsForm) => {
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
  }, []);

  /** Upload first, then capture; the first failure stops the rest. */
  const submitSequence = useCallback(
    async (form: CompanyDetailsForm, licenseFile: File) => {
      const session = bindToSession();
      let document: UploadedCompanyDocument;
      const saved = savedDocumentFor(licenseFile);

      if (saved) {
        // The read-back returned this file and it was not replaced, so the id
        // the service already issued is sent instead of uploading it again.
        document = toSavedDocument(saved, 'TRADE_LICENSE');
      } else {
        try {
          const upload = await session.run(() => uploadDocument(licenseFile, 'TRADE_LICENSE'));

          if (upload.status !== 'SUCCESS') {
            setSubmitError(`${failures.upload} ${failureMessage(upload)}`);
            return;
          }

          document = toUploadedDocument(licenseFile, 'TRADE_LICENSE', upload.document_id);
        } catch (error) {
          if (isSessionChangedError(error)) {
            return;
          }
          setSubmitError(describeFailure(failures.upload, error, 'Please try again.'));
          return;
        }
      }

      try {
        const response = await session.run(() => captureCompanyDetails(
          buildCaptureCompanyDetailsPayload(form, [document]),
        ));

        if (response.status !== 'SUCCESS') {
          setSubmitError(`${failures.capture} ${failureMessage(response)}`);
          return;
        }

        onSuccess?.({ values: form, response });
      } catch (error) {
        if (isSessionChangedError(error)) {
          return;
        }
        setSubmitError(describeFailure(failures.capture, error, 'Please try again.'));
      }
    },
    [onSuccess],
  );

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setHasSubmitted(true);
      setSubmitError(null);

      if (inFlight.current) {
        return;
      }

      if (Object.keys(allErrors).length > 0) {
        focusFirstInvalidField();
        return;
      }

      // Nothing has changed since the service saved these details, so Continue
      // moves on instead of uploading and posting the same values again.
      if (savedValues && isSameFormValues(values, savedValues)) {
        onSuccess?.({ values, response: null });
        return;
      }

      // Validation guarantees the file; this narrows the type.
      const licenseFile = values.tradeLicenseDocument;
      if (!licenseFile) {
        return;
      }

      inFlight.current = true;
      setIsSubmitting(true);

      void submitSequence(values, licenseFile).finally(() => {
        inFlight.current = false;
        setIsSubmitting(false);
      });
    },
    [allErrors, onSuccess, savedValues, submitSequence, values],
  );

  return {
    values,
    errors,
    submitError,
    isSubmitting,
    isValid: Object.keys(allErrors).length === 0,
    setField,
    markTouched,
    handleSubmit,
  };
}