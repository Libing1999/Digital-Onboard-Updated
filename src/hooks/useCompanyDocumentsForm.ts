import { useCallback, useMemo, useRef, useState, type FormEvent } from 'react';

import { ApiError } from '@/services/api/client';
import { bindToSession, isSessionChangedError } from '@/services/authSession';
import { savedDocumentFor } from '@/utils/files';
import { isSameFormValues } from '@/utils/formState';
import {
  buildCaptureCompanyDocumentsPayload,
  captureCompanyDocuments,
  failureMessage,
  toSavedDocument,
  toUploadedDocument,
  uploadDocument,
} from '@/services/api/onboardingApi';
import { companyDocumentFields, companyDocumentsContent } from '@/services/companyDocumentsContent';
import { validateCompanyDocuments } from '@/services/companyDocumentsValidation';
import type {
  CaptureCompanyDocumentsResponse,
  CompanyDocumentsErrors,
  CompanyDocumentsForm,
  UploadedCompanyDocument,
} from '@/types';

const { failures } = companyDocumentsContent;

type TouchedFields = Partial<Record<keyof CompanyDocumentsForm, boolean>>;

/** Prefixes the step that failed to whatever the service said went wrong. */
const describeFailure = (step: string, error: unknown, fallback: string): string => {
  const detail = error instanceof ApiError ? error.message : fallback;
  return `${step} ${detail}`;
};

export interface UseCompanyDocumentsFormOptions {
  /** Seeds the fields; every upload starts empty for a new application. */
  initialValues: CompanyDocumentsForm;
  /**
   * The documents the service already holds. While nothing has been changed
   * from these, Upload moves on without calling the service at all.
   */
  savedValues?: CompanyDocumentsForm | null | undefined;
  /**
   * Runs once the step is saved. `response` is null when nothing had changed,
   * so no call was made.
   */
  onSuccess?: (result: {
    values: CompanyDocumentsForm;
    documents: UploadedCompanyDocument[];
    response: CaptureCompanyDocumentsResponse | null;
  }) => void;
}

export interface UseCompanyDocumentsFormResult {
  values: CompanyDocumentsForm;
  /** Only the messages the applicant should see right now. */
  errors: CompanyDocumentsErrors;
  submitError: string | null;
  isSubmitting: boolean;
  /** False while a required document is missing, so Upload stays disabled. */
  isValid: boolean;
  setDocument: (field: keyof CompanyDocumentsForm, file: File | null) => void;
  markTouched: (field: keyof CompanyDocumentsForm) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/**
 * Form state and submission for the corporate Upload Company Documents step.
 *
 * Upload sends one call per attached document, in the order the screen shows
 * them, and the ids they return go into the capture call. The first failure
 * stops the rest, so nothing is saved half-way.
 */
export function useCompanyDocumentsForm({
  initialValues,
  savedValues,
  onSuccess,
}: UseCompanyDocumentsFormOptions): UseCompanyDocumentsFormResult {
  const [values, setValues] = useState<CompanyDocumentsForm>(initialValues);
  const [touched, setTouched] = useState<TouchedFields>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** Blocks a second run while the sequence is in flight. */
  const inFlight = useRef(false);

  const allErrors = useMemo(() => validateCompanyDocuments(values), [values]);

  const errors = useMemo<CompanyDocumentsErrors>(
    () =>
      Object.fromEntries(
        Object.entries(allErrors).filter(
          ([key]) => hasSubmitted || touched[key as keyof CompanyDocumentsForm],
        ),
      ),
    [allErrors, hasSubmitted, touched],
  );

  const setDocument = useCallback(
    (field: keyof CompanyDocumentsForm, file: File | null) => {
      setValues((current) => ({ ...current, [field]: file }));
    },
    [],
  );

  const markTouched = useCallback((field: keyof CompanyDocumentsForm) => {
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
  }, []);

  /** One upload per attached document, then the capture call. */
  const submitSequence = useCallback(
    async (form: CompanyDocumentsForm) => {
      const session = bindToSession();
      const documents: UploadedCompanyDocument[] = [];

      for (const { field, code } of companyDocumentFields) {
        const file = form[field];

        // The optional document is simply left out when nothing is attached.
        if (!file) {
          continue;
        }

        const saved = savedDocumentFor(file);

        // A document the read-back returned keeps the id it already has.
        if (saved) {
          documents.push(toSavedDocument(saved, code));
          continue;
        }

        try {
          const upload = await session.run(() => uploadDocument(file, code));

          if (upload.status !== 'SUCCESS') {
            setSubmitError(`${failures.upload} ${failureMessage(upload)}`);
            return;
          }

          documents.push(toUploadedDocument(file, code, upload.document_id));
        } catch (error) {
          if (isSessionChangedError(error)) {
            return;
          }
          setSubmitError(describeFailure(failures.upload, error, 'Please try again.'));
          return;
        }
      }

      try {
        const response = await session.run(() => captureCompanyDocuments(
          buildCaptureCompanyDocumentsPayload(documents),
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

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setHasSubmitted(true);
      setSubmitError(null);

      if (inFlight.current || Object.keys(allErrors).length > 0) {
        return;
      }

      // Every document is the one the service already holds, so Upload moves
      // on instead of saving the same documents again. A replaced or newly
      // attached file is a different File, so it still goes through the calls.
      if (savedValues && isSameFormValues(values, savedValues)) {
        onSuccess?.({ values, documents: [], response: null });
        return;
      }

      inFlight.current = true;
      setIsSubmitting(true);

      void submitSequence(values).finally(() => {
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
    setDocument,
    markTouched,
    handleSubmit,
  };
}