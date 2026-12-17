import { appConfig } from '@/utils/env';
import { logApiError } from '@/utils/logger';

import { getAuthGeneration } from '@/services/authSession';

import { buildRequestHeaders } from './headers';

/** Error carrying the HTTP status, so callers can react to specific failures. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const buildUrl = (path: string): string => {
  const base = appConfig.apiBaseUrl.replace(/\/+$/, '');
  const suffix = path.startsWith('/') ? path : `/${path}`;
  return `${base}${suffix}`;
};

/**
 * Prefers the `message` the service sent, so error screens show the API's own
 * wording rather than a generic HTTP line.
 */
const readErrorMessage = async (response: Response): Promise<string> => {
  try {
    const body: unknown = await response.json();

    if (body && typeof body === 'object') {
      // A failure puts the wording under `error`; a success uses `message`.
      const { message, error } = body as { message?: unknown; error?: { message?: unknown } };
      const detail = typeof message === 'string' ? message : error?.message;

      if (typeof detail === 'string' && detail.trim().length > 0) {
        return detail;
      }
    }
  } catch {
    /* body was not JSON - fall through to the status line */
  }

  return `Request failed with status ${String(response.status)}.`;
};

/**
 * Sends the request and unwraps the JSON body, turning both a dead connection
 * and a non-2xx reply into an `ApiError`. Failures are logged here, once, so
 * the callers stay free of logging.
 */
const send = async <TResponse>(url: string, init: RequestInit): Promise<TResponse> => {
  let response: Response;

  try {
    response = await fetch(url, init);
  } catch (error) {
    logApiError(url, error);
    throw new ApiError('Unable to reach the server. Please check your connection.', 0);
  }

  if (!response.ok) {
    const failure = new ApiError(await readErrorMessage(response), response.status);
    logApiError(url, failure);
    throw failure;
  }

  return (await response.json()) as TResponse;
};

/** JSON POST. The base URL comes from `VITE_API_BASE_URL`. */
export const postJson = async <TResponse, TBody>(path: string, body: TBody): Promise<TResponse> =>
  send<TResponse>(buildUrl(path), {
    method: 'POST',
    headers: { ...buildRequestHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

/** POST with no body, for calls the token alone identifies. */
export const postEmpty = async <TResponse>(path: string): Promise<TResponse> =>
  send<TResponse>(buildUrl(path), { method: 'POST', headers: buildRequestHeaders() });

/**
 * Multipart POST, for calls that carry files. The browser sets the
 * `Content-Type` (with its boundary), so it must not be set here.
 */
export const postFormData = async <TResponse>(path: string, body: FormData): Promise<TResponse> =>
  send<TResponse>(buildUrl(path), {
    method: 'POST',
    headers: buildRequestHeaders(),
    body,
  });

/**
 * GETs currently on the wire, by URL. StrictMode runs every effect twice in
 * development, so each screen would otherwise fire its read-back twice; the
 * second caller shares the first request instead of sending another.
 */
const pendingGets = new Map<string, Promise<unknown>>();

/**
 * JSON GET, for the read-back calls. The token and the standard headers ride
 * along exactly as they do on a POST. An identical GET still in flight is
 * reused rather than repeated.
 */
export const getJson = async <TResponse>(path: string): Promise<TResponse> => {
  const url = buildUrl(path);
  // Keyed by session generation too, so one applicant never shares another's read.
  const key = `${String(getAuthGeneration())} ${url}`;
  const pending = pendingGets.get(key);

  if (pending) {
    return pending as Promise<TResponse>;
  }

  const request = send<TResponse>(url, { method: 'GET', headers: buildRequestHeaders() }).finally(
    () => {
      pendingGets.delete(key);
    },
  );
  pendingGets.set(key, request);
  return request;
};