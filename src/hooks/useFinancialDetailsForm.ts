import { useCallback, useMemo, useRef, useState } from 'react';

import { ApiError } from '@/services/api/client';
import { bindToSession, isSessionChangedError } from '@/services/authSession';
import { isSameFormValues } from '@/utils/formState';
import { savedDocumentFor } from '@/utils/files';
import {
  buildCaptureFinancialDetailsPayload,
  captureFinancialDetails,
  failureMessage,
  toSavedDocument,
  toUploadedDocument,
  uploadDocument,
} from '@/services/api/onboardingApi';
import {
  financialDetailsContent,
  isEmploymentStatusId,
} from '@/services/financialDetailsContent';
import {
  documentsForStatus,
  isImmediateError,
  sanitizeFinancialDetailsValue,
  toEmploymentStatusCode,
  validateFinancialDetails,
} from '@/services/financialDetailsValidation';
import type {
  CaptureFinancialDetailsResponse,
  EmploymentStatusCode,
  FinancialDetailsErrors,
  FinancialDetailsForm,
  UploadedFinancialDocument,
} from '@/types';

const { failures } = financialDetailsContent;

type TouchedFields = Partial<Record<keyof FinancialDetailsForm, boolean>>;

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

export interface UseFinancialDetailsFormOptions {
  /** Seeds the fields, e.g. when returning to the screen with Back. */
  initialValues: FinancialDetailsForm;
  /**
   * What the service already holds. Continue skips the uploads and the call
   * while the values still match it; leave it out to always post.
   */
  savedValues?: FinancialDetailsForm | null | undefined;
  /**
   * Runs once the details are saved. `response` is null when nothing had been
   * changed, so no call was needed.
   */
  onSuccess?: (result: {
    values: FinancialDetailsForm;
    documents: UploadedFinancialDocument[];
    response: CaptureFinancialDetailsResponse | null;
  }) => void;
}

export interface UseFinancialDetailsFormResult {
  values: FinancialDetailsForm;
  /** Only the messages the applicant should see right now. */
  errors: FinancialDetailsErrors;
  /** Message from a failed call, naming the step that failed. */
  submitError: string | null;
  isSubmitting: boolean;
  setField: <TField extends keyof FinancialDetailsForm>(
    field: TField,
    value: FinancialDetailsForm[TField],
  ) => void;
  markTouched: (field: keyof FinancialDetailsForm) => void;
  handleSubmit: () => void;
}

/**
 * Form state, validation and submission for the Financial Details step.
 *
 * Continue uploads every document the chosen status requires, in order, and
 * only then posts capture-financial-details with the ids those uploads
 * returned. The first failure stops the rest.
 */
export function useFinancialDetailsForm({
  initialValues,
  savedValues,
  onSuccess,
}: UseFinancialDetailsFormOptions): UseFinancialDetailsFormResult {
  const [values, setValues] = useState<FinancialDetailsForm>(initialValues);
  const [touched, setTouched] = useState<TouchedFields>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** Blocks a second run while the sequence is in flight. */
  const inFlight = useRef(false);

  /** The chosen status, as the API spells it; null until one is picked. */
  const status = useMemo<EmploymentStatusCode | null>(
    () =>
      isEmploymentStatusId(values.selectedStatus)
        ? toEmploymentStatusCode(values.selectedStatus)
        : null,
    [values.selectedStatus],
  );

  const allErrors = useMemo(
    () => validateFinancialDetails(values, status),
    [status, values],
  );

  const errors = useMemo<FinancialDetailsErrors>(
    () =>
      Object.fromEntries(
        Object.entries(allErrors).filter(([key, message]) => {
          const field = key as keyof FinancialDetailsForm;
          // A few messages are worth showing mid-entry; the rest wait for the
          // field to be left, or for Continue.
          return hasSubmitted || touched[field] || isImmediateError(field, message);
        }),
      ),
    [allErrors, hasSubmitted, touched],
  );

  const setField = useCallback(
    <TField extends keyof FinancialDetailsForm>(
      field: TField,
      value: FinancialDetailsForm[TField],
    ) => {
      setValues((current) => ({
        ...current,
        [field]: sanitizeFinancialDetailsValue(field, value),
      }));
    },
    [],
  );

  const markTouched = useCallback((field: keyof FinancialDetailsForm) => {
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
  }, []);

  /** Uploads every document, then captures; the first failure stops the rest. */
  const submitSequence = useCallback(
    async (form: FinancialDetailsForm, employmentStatus: EmploymentStatusCode) => {
      const session = bindToSession();
      const documents: UploadedFinancialDocument[] = [];

      // 1..n. One upload per document the applicant changed; a document the
      // read-back returned keeps the id the service already gave it.
      for (const rule of documentsForStatus(employmentStatus)) {
        const file = form[rule.field];

        // Validation guarantees the file; this narrows the type.
        if (!(file instanceof File)) {
          return;
        }

        const saved = savedDocumentFor(file);

        if (saved) {
          documents.push(toSavedDocument(saved, rule.code));
          continue;
        }

        try {
          const upload = await session.run(() => uploadDocument(file, rule.code));

          if (upload.status !== 'SUCCESS') {
            setSubmitError(`${failures.upload} ${failureMessage(upload)}`);
            return;
          }

          documents.push(toUploadedDocument(file, rule.code, upload.document_id));
        } catch (error) {
          if (isSessionChangedError(error)) {
            return;
          }
          setSubmitError(describeFailure(failures.upload, error, 'Please try again.'));
          return;
        }
      }

      // Last. The details, carrying the ids the uploads just returned.
      try {
        const response = await session.run(() => captureFinancialDetails(
          buildCaptureFinancialDetailsPayload(form, employmentStatus, documents),
        ));

        if (response.status !== 'SUCCESS') {
          setSubmitError(`${failures.capture} ${failureMessage(response)}`);
          return;
        }

        onSuccess?.({ values: form, documents, response });
      } catch (error) {
        if (isSessionChangedError(error)) {
          return;
        }
        setSubmitError(describeFailure(failures.capture, error, 'Please try again.'));
      }
    },
    [onSuccess],
  );

  const handleSubmit = useCallback(() => {
    setHasSubmitted(true);
    setSubmitError(null);

    if (inFlight.current || !status) {
      return;
    }

    if (Object.keys(allErrors).length > 0) {
      focusFirstInvalidField();
      return;
    }

    // Nothing has changed since the service saved these details, so Continue
    // moves on instead of uploading and posting the same values again.
    if (savedValues && isSameFormValues(values, savedValues)) {
      onSuccess?.({ values, documents: [], response: null });
      return;
    }

    inFlight.current = true;
    setIsSubmitting(true);

    void submitSequence(values, status).finally(() => {
      inFlight.current = false;
      setIsSubmitting(false);
    });
  }, [allErrors, onSuccess, savedValues, status, submitSequence, values]);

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