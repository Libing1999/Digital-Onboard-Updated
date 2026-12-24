/* eslint-disable no-console -- deliberate developer-facing failure logging */

import { appConfig } from '@/utils/env';

/**
 * Failure logging for API calls.
 *
 * Only failures are logged, and only the error: request and response bodies
 * carry personal data - names, Emirates ID numbers, email addresses - so they
 * are never printed. Use the browser's Network tab to inspect a call.
 *
 * Development only. In a production build `appConfig.isDevelopment` is a
 * literal `false`, so the body below is dropped by the bundler.
 */
export const logApiError = (url: string, error: unknown): void => {
  if (!appConfig.isDevelopment) {
    return;
  }

  console.groupCollapsed(`%c[API] FAILED ${url}`, 'color:#c53030;font-weight:600');
  console.error(error);
  console.groupEnd();
};

/**
 * The UAEKYC SDK's result or failure, for debugging the face check. Its
 * `message` is not shown to the applicant, so this is the only place to read
 * it. Development only, like `logApiError`; no journey token is printed.
 */
export const logFaceVerification = (label: string, detail: unknown): void => {
  if (!appConfig.isDevelopment) {
    return;
  }

  console.groupCollapsed(`%c[UAEKYC] ${label}`, 'color:#005996;font-weight:600');
  console.info(detail);
  console.groupEnd();
};
