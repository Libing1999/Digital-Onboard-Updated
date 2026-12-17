import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError } from '@/services/api/client';
import { failureMessage, fetchCaptcha } from '@/services/api/onboardingApi';
import { personalDetailsContent } from '@/services/personalDetailsContent';

export interface UseCaptchaResult {
  /** Sent with the start call, alongside what the applicant typed. */
  captchaId: string;
  /** A `data:image/png;base64,...` URI, ready for an `<img src>`. */
  image: string;
  isLoading: boolean;
  /** Message from a failed fetch; the image is blank while it is set. */
  error: string | null;
  /** Asks for a new puzzle. The old one is spent once it has been submitted. */
  refresh: () => void;
}

/**
 * The CAPTCHA shown on the personal information step.
 *
 * One puzzle at a time: the id and the image belong together, so they are
 * replaced as a pair. A puzzle is good for a single start call, which is why
 * the screen asks for a new one after every rejected attempt.
 */
export function useCaptcha(): UseCaptchaResult {
  const [captcha, setCaptcha] = useState({ captchaId: '', image: '' });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  /** Bumped by `refresh`; re-runs the effect below. */
  const [attempt, setAttempt] = useState(0);
  /** StrictMode mounts effects twice in development; keep the last result only. */
  const requestId = useRef(0);

  useEffect(() => {
    const current = ++requestId.current;
    setIsLoading(true);
    setError(null);

    fetchCaptcha()
      .then((response) => {
        if (current !== requestId.current) {
          return;
        }

        if (response.status !== 'SUCCESS' || !response.captcha_id || !response.image) {
          setCaptcha({ captchaId: '', image: '' });
          setError(failureMessage(response));
          return;
        }

        setCaptcha({ captchaId: response.captcha_id, image: response.image });
      })
      .catch((requestError: unknown) => {
        if (current !== requestId.current) {
          return;
        }
        setCaptcha({ captchaId: '', image: '' });
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : personalDetailsContent.captcha.failure,
        );
      })
      .finally(() => {
        if (current === requestId.current) {
          setIsLoading(false);
        }
      });
  }, [attempt]);

  const refresh = useCallback(() => {
    setAttempt((count) => count + 1);
  }, []);

  return { ...captcha, isLoading, error, refresh };
}