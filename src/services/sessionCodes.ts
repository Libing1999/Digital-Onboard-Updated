/**
 * The product being applied for, handed over by the referring site.
 *
 * The applicant arrives at `/get-started?product_code=...&request_mode_code=...`.
 * Those two values are lifted out of the URL once, at start-up, kept in
 * `sessionStorage` for the rest of the journey, and stripped from the address
 * bar so they are not on show, not carried in a shared link, and not sent on in
 * a `Referer` header.
 *
 * This keeps them out of sight; it does not make them tamper-proof. Anyone can
 * edit session storage as easily as a query string, so the service still has to
 * validate the codes it is given.
 */

const STORAGE_KEY = 'onboarding.session-codes';

const PRODUCT_CODE_PARAM = 'product_code';
const REQUEST_MODE_CODE_PARAM = 'request_mode_code';

export interface SessionCodes {
  productCode: string;
  requestModeCode: string;
}

const noCodes: SessionCodes = { productCode: '', requestModeCode: '' };

/**
 * Used when session storage cannot be reached at all - a private window, or a
 * browser set to block site data. The journey then lasts as long as the page
 * does, which is no worse than losing the query string would have been.
 */
let inMemory: SessionCodes | null = null;

const readStored = (): SessionCodes | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    const { productCode, requestModeCode } = parsed as Partial<SessionCodes>;
    return {
      productCode: typeof productCode === 'string' ? productCode : '',
      requestModeCode: typeof requestModeCode === 'string' ? requestModeCode : '',
    };
  } catch {
    /* unreadable or blocked - fall back to whatever is held in memory */
    return null;
  }
};

const writeStored = (codes: SessionCodes): void => {
  inMemory = codes;

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(codes));
  } catch {
    /* blocked - `inMemory` above is the fallback */
  }
};

/** Rewrites the address bar without the two codes, leaving everything else. */
const stripFromUrl = (params: URLSearchParams): void => {
  params.delete(PRODUCT_CODE_PARAM);
  params.delete(REQUEST_MODE_CODE_PARAM);

  const search = params.toString();
  const { pathname, hash } = window.location;

  // `replaceState`, not `pushState`: Back should leave the app, not restore a
  // URL that still carries the codes.
  window.history.replaceState({}, '', `${pathname}${search ? `?${search}` : ''}${hash}`);
};

/** Guards against capturing twice; the entry URL is only read once per load. */
let hasCaptured = false;

/**
 * Takes the codes out of the entry URL and remembers them. Safe to call more
 * than once - only the first call does anything - and safe to call late:
 * `getSessionCodes` triggers it if nothing has yet, so module evaluation order
 * cannot leave the store reading before the URL has been captured.
 */
export const captureSessionCodes = (): void => {
  if (hasCaptured) {
    return;
  }
  hasCaptured = true;

  const params = new URLSearchParams(window.location.search);
  const productCode = params.get(PRODUCT_CODE_PARAM)?.trim() ?? '';
  const requestModeCode = params.get(REQUEST_MODE_CODE_PARAM)?.trim() ?? '';

  if (!params.has(PRODUCT_CODE_PARAM) && !params.has(REQUEST_MODE_CODE_PARAM)) {
    // A reload or an internal link; whatever was captured earlier still stands.
    return;
  }

  writeStored({ productCode, requestModeCode });
  stripFromUrl(params);
};

/** `request_mode_code` of the corporate journey; anything else is individual. */
export const CORPORATE_REQUEST_MODE_CODE = 'ONBOARDING_CORPORATE';

/** The codes for this journey, or empty strings when none were handed over. */
export const getSessionCodes = (): SessionCodes => {
  // No-op once the entry URL has been read; here so the first reader wins
  // whatever the import order turns out to be.
  captureSessionCodes();

  return readStored() ?? inMemory ?? noCodes;
};

/**
 * True for the corporate journey, which adds the Company Details step after
 * Financial Details. Read from the entry URL's `request_mode_code`.
 */
export const isCorporateJourney = (): boolean =>
  getSessionCodes().requestModeCode.trim().toUpperCase() === CORPORATE_REQUEST_MODE_CODE;