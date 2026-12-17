import { useEffect, useRef, useState } from 'react';

import { bindToSession, hasValidAuthSession, isSessionChangedError } from '@/services/authSession';

/** The part of a read-back response this hook looks at. */
interface ReadBackResponse<TData> {
  status: string;
  data?: TData | undefined;
}

export interface UseReadBackValuesOptions<TForm, TData> {
  /** The GET that returns what the service holds for this step. */
  fetch: () => Promise<ReadBackResponse<TData>>;
  /** Turns the response `data` into form values. */
  toForm: (data: TData) => TForm;
  /** An untouched form; also what a failed or empty read-back falls back to. */
  empty: TForm;
}

export interface ReadBackValues<TForm> {
  /** What the form starts with, or null while the read-back is running. */
  initialValues: TForm | null;
  /**
   * What the service already holds for this step. Null when the read-back
   * failed or there was nothing saved - in those cases Continue always posts.
   */
  savedValues: TForm | null;
}

/**
 * The values a step's form should start with, or null while they are still
 * being read back, plus what the service already holds.
 *
 * Every visit asks the service again - nothing is kept between screens - so
 * coming back with Back shows what was actually saved. A failed read-back is
 * not worth blocking on: the form opens empty and can be filled in again.
 */
export function useReadBackValues<TForm, TData>({
  fetch,
  toForm,
  empty,
}: UseReadBackValuesOptions<TForm, TData>): ReadBackValues<TForm> {
  const [state, setState] = useState<ReadBackValues<TForm>>(() => ({
    // Nothing to read back without a session, so the form can render at once.
    initialValues: hasValidAuthSession() ? null : empty,
    savedValues: null,
  }));
  /** StrictMode mounts effects twice in development; keep the last result only. */
  const requestId = useRef(0);

  useEffect(() => {
    if (state.initialValues !== null) {
      return;
    }

    const current = ++requestId.current;
    // A reply that lands after the applicant changed is dropped, never shown.
    const session = bindToSession();

    session
      .run(fetch)
      .then((response) => {
        if (current !== requestId.current) {
          return;
        }

        if (response.status === 'SUCCESS' && response.data) {
          const saved = toForm(response.data);
          setState({ initialValues: saved, savedValues: saved });
          return;
        }

        setState({ initialValues: empty, savedValues: null });
      })
      .catch((error: unknown) => {
        if (isSessionChangedError(error)) {
          return;
        }

        if (current === requestId.current) {
          setState({ initialValues: empty, savedValues: null });
        }
      });
    // Runs once: `initialValues` is the guard above, not a trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return state;
}