import { useCallback, useMemo, useRef, useState, type FormEvent } from 'react';

import { ApiError } from '@/services/api/client';
import { bindToSession, isSessionChangedError } from '@/services/authSession';
import { isSameFormValues } from '@/utils/formState';
import { savedDocumentFor } from '@/utils/files';
import {
  buildAuthorizerCaptureEidPayload,
  buildCaptureEidPayload,
  captureAuthorizerEid,
  captureEid,
  eidDedupeCheck,
  failureMessage,
  toSavedDocument,
  toUploadedDocument,
  uploadEidDocument,
} from '@/services/api/onboardingApi';
import { isAuthorizerJourney } from '@/services/authorizerSession';
import { eidDetailsContent } from '@/services/eidDetailsContent';
import {
  isImmediateError,
  sanitizeEidDetailsValue,
  validateEidDetails,
} from '@/services/eidDetailsValidation';
import { EID_DETAILS_MAX_LENGTHS } from '@/services/fieldLengths';
import type {
  EidDetailsErrors,
  EidDetailsForm,
  EidDocumentTypeCode,
  UploadedEidDocument,
  VerifyEidResponse,
} from '@/types';

const { failures } = eidDetailsContent;

const emptyForm: EidDetailsForm = {
  frontDocument: null,
  backDocument: null,
  eidNumber: '',
  expiryDate: '',
  fullName: '',
  arabicName: '',
  dateOfBirth: '',
  countryOfBirth: '',
  profession: '',
  aliasName: '',
  gender: '',
  placeOfResidence: '',
  hasDualNationality: '',
  dualNationalityCountries: [],
};

const MAX_LENGTHS: Partial<Record<keyof EidDetailsForm, number>> = {
  fullName: EID_DETAILS_MAX_LENGTHS.fullName,
  eidNumber: EID_DETAILS_MAX_LENGTHS.eidNumber,
  arabicName: EID_DETAILS_MAX_LENGTHS.arabicName,
  profession: EID_DETAILS_MAX_LENGTHS.profession,
  aliasName: EID_DETAILS_MAX_LENGTHS.aliasName,
  placeOfResidence: EID_DETAILS_MAX_LENGTHS.placeOfResidence,
};

const clampToMaxLength = <TField extends keyof EidDetailsForm>(
  field: TField,
  value: EidDetailsForm[TField],
): EidDetailsForm[TField] => {
  const max = MAX_LENGTHS[field];

  if (max === undefined || typeof value !== 'string' || value.length <= max) {
    return value;
  }

  return value.slice(0, max) as EidDetailsForm[TField];
};

type TouchedFields = Partial<Record<keyof EidDetailsForm, boolean>>;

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

export interface UseEidDetailsFormOptions {
  /** Seeds the fields, e.g. when returning to the screen with Back. */
  initialValues?: EidDetailsForm | null;
  /**
   * What the service already holds. Continue skips the four calls while the
   * values still match it; leave it out to always post.
   */
  savedValues?: EidDetailsForm | null | undefined;
  /**
   * Runs once the details are saved. `response` is null - and so are the ids -
   * when nothing had been changed, so no call was needed.
   */
  onSuccess?: (result: {
    values: EidDetailsForm;
    cardId: string | null;
    documents: UploadedEidDocument[];
    response: VerifyEidResponse | null;
  }) => void;
}

export interface UseEidDetailsFormResult {
  values: EidDetailsForm;
  /** Only the messages the applicant should see right now. */
  errors: EidDetailsErrors;
  /** Message from a failed call, naming the step that failed. */
  submitError: string | null;
  isSubmitting: boolean;
  isValid: boolean;
  setField: <TField extends keyof EidDetailsForm>(
    field: TField,
    value: EidDetailsForm[TField],
  ) => void;
  markTouched: (field: keyof EidDetailsForm) => void;
  markFocused: (field: keyof EidDetailsForm) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/**
 * Form state, validation and submission for the Emirates ID step.
 *
 * Continue runs four dependent calls in order - dedupe, front upload, back
 * upload, capture - stopping at the first failure. Each call feeds the next:
 * `card_id` and both `document_id`s end up in the capture payload.
 */
export function useEidDetailsForm({
  initialValues,
  savedValues,
  onSuccess,
}: UseEidDetailsFormOptions = {}): UseEidDetailsFormResult {
  const [values, setValues] = useState<EidDetailsForm>(initialValues ?? emptyForm);
  const [touched, setTouched] = useState<TouchedFields>({});
  const [focusedField, setFocusedField] = useState<keyof EidDetailsForm | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** Blocks a second run while the sequence is in flight. */
  const inFlight = useRef(false);

  const allErrors = useMemo(() => validateEidDetails(values), [values]);

  const errors = useMemo<EidDetailsErrors>(() => {
    const isBeingTyped = (field: keyof EidDetailsForm): boolean => {
      if (hasSubmitted || focusedField !== field) {
        return false;
      }
      const value = values[field];
      return typeof value === 'string' && value.trim().length > 0;
    };

    return Object.fromEntries(
      Object.entries(allErrors).filter(([key, message]) => {
        const field = key as keyof EidDetailsForm;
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
    <TField extends keyof EidDetailsForm>(field: TField, value: EidDetailsForm[TField]) => {
      setValues((current) => {
        const next = {
          ...current,
          [field]: clampToMaxLength(field, sanitizeEidDetailsValue(field, value)),
        };

        // Answering "No" drops any countries already picked.
        if (field === 'hasDualNationality' && value === 'N') {
          next.dualNationalityCountries = [];
        }

        return next;
      });
    },
    [],
  );

  const markTouched = useCallback((field: keyof EidDetailsForm) => {
    setFocusedField((current) => (current === field ? null : current));
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
  }, []);

  const markFocused = useCallback((field: keyof EidDetailsForm) => {
    setFocusedField(field);
  }, []);

  /**
   * The four calls, in order; the first failure stops the rest. The authoriser
   * journey has no card id to fetch, so it skips the dedupe check and captures
   * through its own endpoint.
   */
  const submitSequence = useCallback(
    async (form: EidDetailsForm, frontFile: File, backFile: File) => {
      const session = bindToSession();
      const isAuthorizer = isAuthorizerJourney();

      // 1. Dedupe - returns the card_id the applicant's capture call needs.
      let cardId: string | null = null;
      if (!isAuthorizer) {
        try {
          const dedupe = await session.run(() => eidDedupeCheck(form.eidNumber));
          if (dedupe.status !== 'SUCCESS') {
            setSubmitError(`${failures.dedupe} ${failureMessage(dedupe)}`);
            return;
          }
          cardId = dedupe.card_id;
        } catch (error) {
          if (isSessionChangedError(error)) {
            return;
          }
          setSubmitError(describeFailure(failures.dedupe, error, 'Please try again.'));
          return;
        }
      }

      /**
       * 2 and 3. A side of the card is only uploaded when it is not the file
       * the read-back returned; an untouched one keeps the id it already has.
       */
      const attachDocument = async (
        file: File,
        code: EidDocumentTypeCode,
        failurePrefix: string,
      ): Promise<UploadedEidDocument | null> => {
        const saved = savedDocumentFor(file);

        if (saved) {
          return toSavedDocument(saved, code);
        }

        try {
          const upload = await session.run(() => uploadEidDocument(file, code));

          if (upload.status !== 'SUCCESS') {
            setSubmitError(`${failurePrefix} ${failureMessage(upload)}`);
            return null;
          }

          return toUploadedDocument(file, code, upload.document_id);
        } catch (error) {
          if (isSessionChangedError(error)) {
            return null;
          }
          setSubmitError(describeFailure(failurePrefix, error, 'Please try again.'));
          return null;
        }
      };

      const frontDocument = await attachDocument(frontFile, 'EID_FRONT', failures.frontUpload);
      if (!frontDocument) {
        return;
      }

      const backDocument = await attachDocument(backFile, 'EID_BACK', failures.backUpload);
      if (!backDocument) {
        return;
      }

      // 4. Capture - card id from step 1, document ids from steps 2 and 3.
      const documents = [frontDocument, backDocument];
      try {
        const response = await session.run(() =>
          isAuthorizer
            ? captureAuthorizerEid(buildAuthorizerCaptureEidPayload(form, documents))
            : captureEid(buildCaptureEidPayload(form, cardId ?? '', documents)),
        );
        if (response.status !== 'SUCCESS') {
          setSubmitError(`${failures.capture} ${failureMessage(response)}`);
          return;
        }
        onSuccess?.({ values: form, cardId, documents, response });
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
        onSuccess?.({ values, cardId: null, documents: [], response: null });
        return;
      }

      // Validation guarantees both files; this narrows the types.
      const { frontDocument, backDocument } = values;
      if (!frontDocument || !backDocument) {
        return;
      }

      inFlight.current = true;
      setIsSubmitting(true);

      void submitSequence(values, frontDocument, backDocument).finally(() => {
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
    markFocused,
    handleSubmit,
  };
}