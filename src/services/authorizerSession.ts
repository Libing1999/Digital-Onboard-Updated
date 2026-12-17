/**
 * The authoriser journey: a corporate application's authorised signatory
 * opens the link emailed to them, `/authorizer/approve?appRef=...&token=...`.
 *
 * Once the service accepts the link, the application it belongs to is kept in
 * `sessionStorage` for the rest of the visit, so a reload on a later screen
 * still knows which application is being approved. Like the product codes,
 * this is not tamper-proof: the service has to check everything it is sent.
 */

const STORAGE_KEY = 'onboarding.authorizer-session';

export interface AuthorizerSession {
  applicationReferenceNumber: string;
  /**
   * The application's numeric id, from the consume-link response; the start
   * and complete calls send it. Null when the service did not return one.
   */
  applicationId: number | null;
  /**
   * The journey the consume-link call opened, sent by the start and complete
   * calls. Null when the service did not return one.
   */
  journeyId: string | null;
  /**
   * `authorizer_journey_step`: the step the authoriser had finished, from the
   * consume-link (or their complete) response. Decides where they rejoin once
   * their OTP is accepted. Null when the service did not send one.
   */
  journeyStep: string | null;
}

/** Fallback when session storage is blocked: lasts as long as the page. */
let inMemory: AuthorizerSession | null = null;

/** Remembers the application the accepted link belongs to. */
export const saveAuthorizerSession = (session: AuthorizerSession): void => {
  inMemory = session;

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    /* blocked - `inMemory` above is the fallback */
  }
};

/** The application being approved, or null outside the authoriser journey. */
export const getAuthorizerSession = (): AuthorizerSession | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      const stored =
        parsed && typeof parsed === 'object' ? (parsed as Partial<AuthorizerSession>) : {};
      const reference = stored.applicationReferenceNumber;

      if (typeof reference === 'string' && reference.length > 0) {
        return {
          applicationReferenceNumber: reference,
          applicationId: typeof stored.applicationId === 'number' ? stored.applicationId : null,
          journeyId: typeof stored.journeyId === 'string' ? stored.journeyId : null,
          journeyStep: typeof stored.journeyStep === 'string' ? stored.journeyStep : null,
        };
      }
    }
  } catch {
    /* unreadable or blocked - fall back to whatever is held in memory */
  }

  return inMemory;
};

/**
 * Ends the authoriser journey in this tab, so an applicant who starts or
 * resumes one here afterwards is not sent to the authoriser's endpoints.
 */
export const clearAuthorizerSession = (): void => {
  inMemory = null;

  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* blocked - clearing `inMemory` above is enough */
  }
};

/** True once an authoriser link has been accepted in this visit. */
export const isAuthorizerJourney = (): boolean => getAuthorizerSession() !== null;