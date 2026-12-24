import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError } from '@/services/api/client';
import { startFaceVerification } from '@/services/api/onboardingApi';
import { bindToSession, isSessionChangedError } from '@/services/authSession';
import { faceVerificationContent } from '@/services/faceVerificationContent';
import {
  errorCodeName,
  readJourneyToken,
  toFaceVerificationOutcome,
} from '@/services/faceVerificationResult';
import { loadUaeKycSdk, preloadUaeKyc } from '@/services/uaekyc/sdkLoader';
import type { UaeKycJourneyConfig, UaeKycSdk } from '@/types';
import { appConfig } from '@/utils/env';
import { logFaceVerification } from '@/utils/logger';

const { outcomes } = faceVerificationContent;

/** The SDK mounts its iframe in the element with this id; the name is fixed by the SDK. */
export const UAE_KYC_CONTAINER_ID = 'uae-kyc-container';

/** The brand's primary colour, for the SDK's buttons and highlights. */
const ACCENT_COLOR = '#005996';

/**
 * Demo mode's stand-in for a real token. UAEKYC rejects it at the SDK's
 * handshake, which is the point: it shows the SDK loading and reporting back.
 */
const DEMO_JOURNEY_TOKEN = '00000000-0000-4000-8000-000000000000';

/** How long the dummy-token run may take before the demo camera is shown anyway. */
const DEMO_TIMEOUT_MS = 20_000;

/**
 * - `idle`: the instructions, before Start.
 * - `starting`: fetching the token and loading the SDK.
 * - `capturing`: the SDK's camera view is on screen.
 * - `success` / `retry` / `blocked`: the SDK's result, mapped.
 * - `unsupported`: this browser or device cannot run the SDK.
 * - `demo`: development only; the SDK stopped and the portal's own demo
 *   camera is shown instead.
 */
export type FaceVerificationPhase =
  | 'idle'
  | 'starting'
  | 'capturing'
  | 'success'
  | 'retry'
  | 'blocked'
  | 'unsupported'
  | 'demo';

interface FaceVerificationState {
  phase: FaceVerificationPhase;
  /**
   * Our wording for the current outcome; null while idle or in progress. In
   * the `demo` phase, a developer-facing summary of what the SDK returned.
   */
  message: string | null;
}

export interface UseFaceVerificationResult extends FaceVerificationState {
  /**
   * Asks the service for a new journey token, then starts the SDK with it,
   * which opens the camera for the liveness check.
   */
  start: () => void;
}

/** Removes the SDK's iframe, which also releases the camera. */
const clearContainer = (): void => {
  document.getElementById(UAE_KYC_CONTAINER_ID)?.replaceChildren();
};

const buildJourneyConfig = (journeyToken: string): UaeKycJourneyConfig => ({
  journeyToken,
  language: 'en',
  accentColor: ACCENT_COLOR,
  // Fails up front on a device without camera, WebAssembly or HTTPS, instead
  // of part-way through the journey.
  enforceSupportCheck: true,
  ...(appConfig.uaekycApiDomain ? { apiDomain: appConfig.uaekycApiDomain } : {}),
});

/**
 * Runs one face verification attempt with the UAEKYC Web SDK: a fresh token
 * from the service, then the SDK's camera journey inside
 * `#uae-kyc-container`, then its result mapped to our own messages.
 *
 * The token is only requested on Start, never on mount: each token counts as
 * an attempt, and StrictMode would otherwise request two in development.
 */
export function useFaceVerification(): UseFaceVerificationResult {
  const [state, setState] = useState<FaceVerificationState>({
    phase: 'idle',
    message: null,
  });
  /** Bumped by every attempt and on unmount, so a late SDK callback is ignored. */
  const attemptRef = useRef(0);
  const isMountedRef = useRef(false);
  /** Blocks a second Start while one is in progress. */
  const busyRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    // Warms the WASM and models while the applicant reads the instructions.
    preloadUaeKyc();

    return () => {
      isMountedRef.current = false;
      attemptRef.current += 1;
      busyRef.current = false;
      // The SDK has no cancel: removing its iframe is what stops the camera.
      clearContainer();
    };
  }, []);

  const run = useCallback(async () => {
    attemptRef.current += 1;
    const attempt = attemptRef.current;
    const isCurrent = (): boolean => isMountedRef.current && attemptRef.current === attempt;

    const finish = (phase: FaceVerificationPhase, message: string): void => {
      busyRef.current = false;
      setState((current) => ({ ...current, phase, message }));
    };

    setState((current) => ({ ...current, phase: 'starting', message: null }));

    // 1. A fresh journey token from the service, which gets it from UAEKYC.
    //    Single use and valid for 10 minutes, so it is fetched on Start, right
    //    before the SDK. Demo mode, in development only, uses a dummy instead.
    let journeyToken = appConfig.uaekycDemoMode ? DEMO_JOURNEY_TOKEN : '';

    if (!journeyToken) {
      try {
        const response = await bindToSession().run(startFaceVerification);
        if (!isCurrent()) {
          return;
        }

        const issuedToken = readJourneyToken(response);
        if (!issuedToken) {
          // The message only: a reply may carry a live token.
          logFaceVerification('start refused', response.message);
          finish('retry', outcomes.startFailed);
          return;
        }

        journeyToken = issuedToken;
      } catch (error) {
        if (isSessionChangedError(error) || !isCurrent()) {
          busyRef.current = false;
          return;
        }
        // 429: the service's attempt limit is reached.
        if (error instanceof ApiError && error.status === 429) {
          finish('blocked', outcomes.blocked);
          return;
        }
        // Status 0 is our own "check your connection" wording. Anything else may
        // be UAEKYC's, passed on by the service, so it is not shown.
        const isOffline = error instanceof ApiError && error.status === 0;
        finish('retry', isOffline ? error.message : outcomes.startFailed);
        return;
      }
    }

    // 2. The SDK itself, usually already loaded by the preload.
    let sdk: UaeKycSdk;
    try {
      sdk = await loadUaeKycSdk();
    } catch (error) {
      logFaceVerification('SDK failed to load', error);
      if (isCurrent()) {
        finish('retry', outcomes.startFailed);
      }
      return;
    }

    if (!isCurrent()) {
      return;
    }

    // 3. Open the camera. The container is already in the page; the SDK shows
    //    it, mounts its iframe there, and hides it again when the journey ends.
    setState((current) => ({ ...current, phase: 'capturing' }));
    const { Status, ErrorCode, UnsupportedDeviceError, version } = sdk;
    /** Set by whichever ends the attempt first: the SDK's result or the demo timeout. */
    let reported = false;
    const isDemoRun = journeyToken === DEMO_JOURNEY_TOKEN;

    // Demo token only: if the SDK shows its own error screen and waits instead
    // of reporting back, fall through to the demo camera after a while.
    if (isDemoRun) {
      window.setTimeout(() => {
        if (reported || !isCurrent()) {
          return;
        }
        reported = true;
        clearContainer();
        finish(
          'demo',
          `SDK ${version} did not report back within ${String(DEMO_TIMEOUT_MS / 1000)} seconds. The console has its log.`,
        );
      }, DEMO_TIMEOUT_MS);
    }

    try {
      await sdk.startJourney(buildJourneyConfig(journeyToken), (result) => {
        if (reported || !isCurrent()) {
          return;
        }
        reported = true;

        const statusName = errorCodeName(result.status, Status as unknown as Record<string, number>);
        const codeName = errorCodeName(result.code, ErrorCode);
        logFaceVerification('journey result', { ...result, statusName, codeName });

        // Demo mode: the SDK ran and reported back, but cannot reach its
        // camera without a real token. Show what it said and the demo camera.
        if (isDemoRun && result.status !== Status.Success) {
          finish(
            'demo',
            `SDK ${version} returned ${statusName ?? String(result.status)}` +
              `${codeName ? ` (${codeName})` : ''}: ${result.message}`,
          );
          return;
        }

        const outcome = toFaceVerificationOutcome(result, Status);
        finish(outcome.kind, outcome.message);
      });
    } catch (error) {
      logFaceVerification('startJourney failed', error);
      if (reported || !isCurrent()) {
        return;
      }
      reported = true;
      clearContainer();

      if (error instanceof UnsupportedDeviceError) {
        finish('unsupported', outcomes.unsupported);
        return;
      }
      if (isDemoRun) {
        const detail = error instanceof Error ? error.message : 'unknown error';
        finish('demo', `SDK ${version} could not start the journey: ${detail}`);
        return;
      }
      finish('retry', outcomes.error);
    }
  }, []);

  const start = useCallback(() => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    void run();
  }, [run]);

  return { ...state, start };
}
