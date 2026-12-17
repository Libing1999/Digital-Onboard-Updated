/**
 * Holds the access token for the life of the tab, in a module variable rather
 * than the UI store or web storage: nothing can render it by accident and it is
 * gone on refresh. `authorizationHeader()` is what later API calls should use.
 */

interface AuthSession {
  accessToken: string;
  tokenType: string;
  /** Epoch milliseconds after which the token should not be used. */
  expiresAt: number;
}

let session: AuthSession | null = null;

/**
 * Bumped whenever the signed-in applicant changes (sign-in, token replaced,
 * sign-out). Work started under one generation must not touch the network or
 * the UI under another; see `bindToSession`.
 */
let generation = 0;

export const getAuthGeneration = (): number => generation;

export const setAuthSession = (token: {
  access_token: string;
  token_type: string;
  expires_in: number;
}): void => {
  generation += 1;
  session = {
    accessToken: token.access_token,
    tokenType: token.token_type,
    expiresAt: Date.now() + token.expires_in * 1000,
  };
};

export const clearAuthSession = (): void => {
  generation += 1;
  session = null;
};

export const hasValidAuthSession = (): boolean =>
  session !== null && session.expiresAt > Date.now();

/** `Bearer <token>` for the Authorization header, or null when signed out. */
export const authorizationHeader = (): string | null =>
  hasValidAuthSession() && session ? `${session.tokenType} ${session.accessToken}` : null;

/** Thrown when work started for one applicant is still running after the session changed. */
export class SessionChangedError extends Error {
  constructor() {
    super('The session changed while this request was in progress.');
    this.name = 'SessionChangedError';
  }
}

export const isSessionChangedError = (error: unknown): error is SessionChangedError =>
  error instanceof SessionChangedError;

export interface SessionBinding {
  /** Throws `SessionChangedError` when the session is no longer the one captured. */
  assertCurrent: () => void;
  /**
   * Checks the session, starts the call, and checks again once it settles, so a
   * reply meant for a former applicant is never handed back.
   */
  run: <T>(call: () => Promise<T>) => Promise<T>;
}

/** Captures the current session; use one binding per user operation. */
export const bindToSession = (): SessionBinding => {
  const captured = generation;

  const assertCurrent = (): void => {
    if (generation !== captured) {
      throw new SessionChangedError();
    }
  };

  return {
    assertCurrent,
    run: async <T>(call: () => Promise<T>): Promise<T> => {
      assertCurrent();
      const result = await call();
      assertCurrent();
      return result;
    },
  };
};
