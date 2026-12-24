/**
 * Face verification (UAEKYC).
 *
 * The SDK under `public/uaekyc/` is loaded at runtime, not bundled, so its
 * shape is declared here. Written against Web SDK v3.10.0.
 */

/**
 * The SDK's result codes. They are numbers, read from the loaded module's own
 * `Status` object rather than hard-coded, so an SDK upgrade that renumbers them
 * cannot silently break the mapping.
 */
export interface UaeKycStatusCodes {
  readonly Cancelled: number;
  readonly DocumentVerificationFailed: number;
  readonly FaceVerificationFailed: number;
  readonly Expired: number;
  readonly Error: number;
  readonly Success: number;
  readonly Unknown: number;
  readonly Blocked: number;
  readonly RuleRejected: number;
}

/** What the SDK hands the callback when the journey ends. */
export interface UaeKycJourneyResult {
  status: number;
  /** UAEKYC's own wording: logged only, never shown to the applicant. */
  message: string;
  /** Present only when `status` is `Error`; a key of `ErrorCode`. */
  code?: number;
}

/** Options for `startJourney`. Only `journeyToken` is required. */
export interface UaeKycJourneyConfig {
  journeyToken: string;
  /** UAEKYC host the SDK calls from the browser. Per environment. */
  apiDomain?: string;
  language?: 'en' | 'ar';
  theme?: 'light' | 'dark';
  /** Hex colour for the SDK's buttons and highlights. */
  accentColor?: string;
  logoUrl?: string;
  privacyPolicyUrl?: string;
  docCaptureCamFacingMode?: 'user' | 'environment';
  /** Throw `UnsupportedDeviceError` up front instead of failing mid-journey. */
  enforceSupportCheck?: boolean;
}

/** The parts of the SDK this app uses, as it registers them on `window.UAEKYC`. */
export interface UaeKycSdk {
  readonly version: string;
  readonly Status: UaeKycStatusCodes;
  readonly ErrorCode: Readonly<Record<string, number>>;
  readonly UnsupportedDeviceError: new (...args: never[]) => Error;
  /**
   * Mounts the journey iframe inside `#uae-kyc-container` and opens the
   * camera. Resolves once the frame is loading; the result arrives later
   * through `onResult`.
   */
  startJourney: (
    config: UaeKycJourneyConfig,
    onResult: (result: UaeKycJourneyResult) => void,
  ) => Promise<void>;
  /** Downloads the WASM and models ahead of time. Safe to call repeatedly. */
  preload: (options?: { assets?: string[] }) => Promise<unknown>;
}

/**
 * `POST /applications/face-verification/start`. The service passes on UAEKYC's
 * own Create Journey reply, so unlike the other onboarding calls it answers
 * with `success` and camelCase fields under `data`.
 */
export interface StartFaceVerificationResponse {
  success: boolean;
  message?: string;
  data?: {
    /** Single use: the SDK is started with it once. */
    journeyToken?: string;
    /** Epoch milliseconds. The token is valid for 10 minutes. */
    expiresAt?: number;
  } | null;
}
