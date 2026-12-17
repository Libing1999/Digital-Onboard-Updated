import { useCallback, useMemo, useRef, useState, type FormEvent } from 'react';

import { ApiError } from '@/services/api/client';
import { bindToSession, isSessionChangedError } from '@/services/authSession';
import { isSameFormValues } from '@/utils/formState';
import {
  buildCaptureCompanyBusinessInformationPayload,
  captureCompanyBusinessInformation,
  failureMessage,
} from '@/services/api/onboardingApi';
import { companyBusinessInformationContent } from '@/services/companyBusinessInformationContent';
import {
  hasNoErrors,
  MAX_SHAREHOLDERS,
  sanitizeCompanyBusinessValue,
  sanitizeShareholderValue,
  validateCompanyBusinessInformation,
} from '@/services/companyBusinessInformationValidation';
import type {
  CaptureCompanyBusinessInformationResponse,
  CompanyBusinessInformationErrors,
  CompanyBusinessInformationForm,
  CompanyShareholder,
  CompanyShareholderErrors,
} from '@/types';
import { emptyShareholder } from '@/types/formDrafts';

const { failures } = companyBusinessInformationContent;

/** A field of the form, or one cell of the table: `0.name`. */
type TouchedKey = string;

export interface UseCompanyBusinessInformationFormOptions {
  /** Seeds the fields, from the read-back or empty for a new application. */
  initialValues: CompanyBusinessInformationForm;
  /**
   * What the service already holds. Continue skips the call while the values
   * still match it; leave it out to always post.
   */
  savedValues?: CompanyBusinessInformationForm | null | undefined;
  /** Runs once the service has accepted the answers. */
  onSuccess?: (result: {
    values: CompanyBusinessInformationForm;
    response: CaptureCompanyBusinessInformationResponse | null;
  }) => void;
}

export interface UseCompanyBusinessInformationFormResult {
  values: CompanyBusinessInformationForm;
  /** Only the messages the applicant should see right now. */
  errors: CompanyBusinessInformationErrors;
  submitError: string | null;
  isSubmitting: boolean;
  /** False while anything is missing, so Continue stays disabled. */
  isValid: boolean;
  setField: (field: 'isHoldingCompany' | 'industrialSector', value: string) => void;
  setCountries: (countries: string[]) => void;
  setShareholderField: <TField extends keyof CompanyShareholder>(
    index: number,
    field: TField,
    value: CompanyShareholder[TField],
  ) => void;
  /** Appends an empty row to the shareholder table, up to the maximum. */
  addShareholder: () => void;
  /** Drops one row; the table always keeps at least one. */
  removeShareholder: (index: number) => void;
  markTouched: (key: TouchedKey) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/** Form state, validation and submission for Company Business Information. */
export function useCompanyBusinessInformationForm({
  initialValues,
  savedValues,
  onSuccess,
}: UseCompanyBusinessInformationFormOptions): UseCompanyBusinessInformationFormResult {
  const [values, setValues] = useState<CompanyBusinessInformationForm>(initialValues);
  const [touched, setTouched] = useState<Record<TouchedKey, boolean>>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** Blocks a second POST while one is in flight. */
  const inFlight = useRef(false);

  const allErrors = useMemo(() => validateCompanyBusinessInformation(values), [values]);

  /** A message is held back until its field is left, or Continue is pressed. */
  const errors = useMemo<CompanyBusinessInformationErrors>(() => {
    const shown = (key: TouchedKey): boolean => hasSubmitted || touched[key] === true;

    const rows: CompanyShareholderErrors[] = (allErrors.rows ?? []).map((row, index) =>
      Object.fromEntries(
        Object.entries(row).filter(([field]) => shown(`${String(index)}.${field}`)),
      ),
    );

    return {
      ...(shown('isHoldingCompany') && allErrors.isHoldingCompany
        ? { isHoldingCompany: allErrors.isHoldingCompany }
        : {}),
      ...(shown('industrialSector') && allErrors.industrialSector
        ? { industrialSector: allErrors.industrialSector }
        : {}),
      ...(shown('countriesOfOperation') && allErrors.countriesOfOperation
        ? { countriesOfOperation: allErrors.countriesOfOperation }
        : {}),
      ...(hasSubmitted && allErrors.shareholders ? { shareholders: allErrors.shareholders } : {}),
      // A total over 100% is worth saying as soon as it happens, whether or not
      // the row that tipped it over has been left yet.
      ...(allErrors.shareholdingTotal ? { shareholdingTotal: allErrors.shareholdingTotal } : {}),
      rows,
    };
  }, [allErrors, hasSubmitted, touched]);

  const setField = useCallback(
    (field: 'isHoldingCompany' | 'industrialSector', value: string) => {
      setValues((current) => {
        const next = {
          ...current,
          [field]:
            field === 'isHoldingCompany' ? value : sanitizeCompanyBusinessValue(field, value),
        };
        return next;
      });
    },
    [],
  );

  const setCountries = useCallback(
    (countries: string[]) => {
      setValues((current) => {
        const next = { ...current, countriesOfOperation: countries };
        return next;
      });
    },
    [],
  );

  const setShareholderField = useCallback(
    <TField extends keyof CompanyShareholder>(
      index: number,
      field: TField,
      value: CompanyShareholder[TField],
    ) => {
      setValues((current) => {
        const shareholders = current.shareholders.map((shareholder, position) =>
          position === index
            ? { ...shareholder, [field]: sanitizeShareholderValue(field, value) }
            : shareholder,
        );
        const next = { ...current, shareholders };
        return next;
      });
    },
    [],
  );

  const addShareholder = useCallback(() => {
    setValues((current) =>
      current.shareholders.length >= MAX_SHAREHOLDERS
        ? current
        : { ...current, shareholders: [...current.shareholders, emptyShareholder()] },
    );
  }, []);

  const removeShareholder = useCallback((index: number) => {
    setValues((current) =>
      current.shareholders.length <= 1
        ? current
        : {
            ...current,
            shareholders: current.shareholders.filter((_, position) => position !== index),
          },
    );

    // Row messages are keyed by position, so the ones below the removed row
    // would now belong to the wrong row: they start again as untouched.
    setTouched((current) =>
      Object.fromEntries(Object.entries(current).filter(([key]) => !/^\d+\./.test(key))),
    );
  }, []);

  const markTouched = useCallback((key: TouchedKey) => {
    setTouched((current) => (current[key] ? current : { ...current, [key]: true }));
  }, []);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setHasSubmitted(true);
      setSubmitError(null);

      if (inFlight.current || !hasNoErrors(allErrors)) {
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
        .run(() =>
          captureCompanyBusinessInformation(buildCaptureCompanyBusinessInformationPayload(values)),
        )
        .then((response) => {
          if (response.status !== 'SUCCESS') {
            setSubmitError(`${failures.capture} ${failureMessage(response)}`);
            return;
          }
          onSuccess?.({ values, response });
        })
        .catch((error: unknown) => {
          if (isSessionChangedError(error)) {
            return;
          }
          const detail = error instanceof ApiError ? error.message : 'Please try again.';
          setSubmitError(`${failures.capture} ${detail}`);
        })
        .finally(() => {
          inFlight.current = false;
          setIsSubmitting(false);
        });
    },
    [allErrors, onSuccess, savedValues, values],
  );

  return {
    values,
    errors,
    submitError,
    isSubmitting,
    isValid: hasNoErrors(allErrors),
    setField,
    setCountries,
    setShareholderField,
    addShareholder,
    removeShareholder,
    markTouched,
    handleSubmit,
  };
}