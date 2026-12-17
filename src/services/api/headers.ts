/**
 * The headers every onboarding call carries. The service rejects a request that
 * is missing any of them, so they are built here once rather than per endpoint.
 */

import { authorizationHeader } from '@/services/authSession';
import { appConfig } from '@/utils/env';

/**
 * `yyyy-mm-dd hh:mm:ss` in the zone named by `Transaction-Time-Zone`, so the
 * stamp and the zone header agree. `sv-SE` is the locale whose date format is
 * already that shape.
 */
const transactionDateTime = (): string =>
  new Intl.DateTimeFormat('sv-SE', {
    timeZone: appConfig.transactionTimeZoneIana,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date());

/** A per-request id for tracing. `randomUUID` needs a secure context. */
const transactionId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  // Non-secure context (plain http on a LAN address): good enough for tracing.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
};

/**
 * Headers for one request. `Content-Type` is left to the caller: JSON sets it,
 * multipart must not, so the browser can add the boundary itself.
 */
export const buildRequestHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Channel-Id': appConfig.channelId,
    'Country-Of-Origin': appConfig.countryOfOrigin,
    'Transaction-Date-Time': transactionDateTime(),
    'Transaction-Id': transactionId(),
    'Transaction-Time-Zone': appConfig.transactionTimeZone,
  };

  // Present only after the OTP step; the earlier calls are unauthenticated.
  const authorization = authorizationHeader();
  if (authorization) {
    headers.Authorization = authorization;
  }

  return headers;
};
