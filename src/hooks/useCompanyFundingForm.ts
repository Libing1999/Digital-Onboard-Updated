import { useCallback, useMemo, useRef, useState, type FormEvent } from 'react';

import { ApiError } from '@/services/api/client';
import { bindToSession, isSessionChangedError } from '@/services/authSession';
import {
  buildCaptureCompanyFundingPayload,
  captureCompanyFunding,
  failureMessage,
  toSavedDocument,
  toUploadedDocument,
  uploadDocument,
} from '@/services/api/onboardingApi';
import { companyFundingContent } from '@/services/companyFundingContent';
import {
  needsDeclaration,
  sanitizeIban,
  validateCompanyFunding,
} from '@/services/companyFundingValidation';
import type {
  CaptureCompanyFundingResponse,
  CompanyFundingErrors,
  CompanyFundingForm,
  UploadedCompanyDocument,
} from '@/types';
import { savedDocumentFor } from '@/utils/files';
import { isSameFormValues } from '@/utils/formState';

const { failures } = companyFundingContent;

type TouchedFields = Partial<Record<keyof CompanyFundingForm, boolean>>;

const captureApplicantFunding = (
  values: CompanyFundingForm,
  documents: UploadedCompanyDocument[],
): Promise<CaptureCompanyFundingResponse> =>
  captureCompanyFunding(buildCaptureCompanyFundingPayload(values, documents));

/** Prefixes the step that failed to whatever the service said went wrong. */
const describeFailure = (step: string, error: unknown, fallback: string): string => {
  const detail = error instanceof ApiError ? error.message : fallback;
  return `${step} ${detail}`;
};

export interface UseCompanyFundingFormOptions {
  /** What the fields start with: the read-back, or the defaults. */
  initialValues: CompanyFundingForm;
  /** What the service already holds; Continue skips the calls while they match. */
  savedValues?: CompanyFundingForm | null | undefined;
  /**
   * The capture call, given the form and the uploaded declaration. Defaults to
   * the applicant's capture-company-funding.
   */
  capture?: (
    values: CompanyFundingForm,
    documents: UploadedCompanyDocument[],
  ) => Promise<CaptureCompanyFundingResponse>;
  /** Runs once the step has been saved, or when nothing had changed. */
  onSuccess?: (result: {
    values: CompanyFundingForm;
    response: CaptureCompanyFundingResponse | null;
  }) => void;
}

export interface UseCompanyFundingFormResult {
  values: CompanyFundingForm;
  /** Only the messages the applicant should see right now. */
  errors: CompanyFundingErrors;
  submitError: string | null;
  isSubmitting: boolean;
  setField: <TField extends keyof CompanyFundingForm>(
    field: TField,
    value: CompanyFundingForm[TField],
  ) => void;
  markTouched: (field: keyof CompanyFundingForm) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/**
 * Form state, validation and submission for the corporate journey's Company
 * IBAN & Authoriser Check step.
 *
 * The declaration is uploaded only when it has actually changed: a document the
 * read-back returned keeps the id the service already gave it.
 */
export function useCompanyFundingForm({
  initialValues,
  savedValues,
  capture = captureApplicantFunding,
  onSuccess,
}: UseCompanyFundingFormOptions): UseCompanyFundingFormResult {
  const [values, setValues] = useState<CompanyFundingForm>(initialValues);
  const [touched, setTouched] = useState<TouchedFields>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** Blocks a second run while the sequence is in flight. */
  const inFlight = useRef(false);

  const allErrors = useMemo(() => validateCompanyFunding(values), [values]);

  const errors = useMemo<CompanyFundingErrors>(
    () =>
      Object.fromEntries(
        Object.entries(allErrors).filter(
          ([key]) => hasSubmitted || touched[key as keyof CompanyFundingForm],
        ),
      ),
    [allErrors, hasSubmitted, touched],
  );

  const setField = useCallback(
    <TField extends keyof CompanyFundingForm>(field: TField, value: CompanyFundingForm[TField]) => {
      setValues((current) => ({
        ...current,
        [field]:
          field === 'fundingIban' && typeof value === 'string' ? sanitizeIban(value) : value,
      }));
    },
    [],
  );

  const markTouched = useCallback((field: keyof CompanyFundingForm) => {
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
  }, []);

  /** The upload, when there is one to make, then the capture call. */
  const submitSequence = useCallback(
    async (form: CompanyFundingForm) => {
      const session = bindToSession();
      const documents: UploadedCompanyDocument[] = [];
      const declaration = needsDeclaration(form) ? form.fatcaDocument : null;

      if (declaration) {
        const saved = savedDocumentFor(declaration);

        if (saved) {
          // Already on file: the service is given back the id it issued.
          documents.push(toSavedDocument(saved, 'FATCA_FORM'));
        } else {
          try {
            const upload = await session.run(() => uploadDocument(declaration, 'FATCA_FORM'));

            if (upload.status !== 'SUCCESS') {
              setSubmitError(`${failures.upload} ${failureMessage(upload)}`);
              return;
            }

            documents.push(toUploadedDocument(declaration, 'FATCA_FORM', upload.document_id));
          } catch (error) {
            if (isSessionChangedError(error)) {
              return;
            }
            setSubmitError(describeFailure(failures.upload, error, 'Please try again.'));
            return;
          }
        }
      }

      try {
        const response = await session.run(() => capture(form, documents));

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
    [capture, onSuccess],
  );

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setHasSubmitted(true);
      setSubmitError(null);

      if (inFlight.current || Object.keys(allErrors).length > 0) {
        return;
      }

      // Nothing has changed since the service saved these answers, so Continue
      // moves on instead of uploading and posting the same values again.
      if (savedValues && isSameFormValues(values, savedValues)) {
        onSuccess?.({ values, response: null });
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
    setField,
    markTouched,
    handleSubmit,
  };
}