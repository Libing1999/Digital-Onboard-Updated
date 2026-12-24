import { faceVerificationContent } from '@/services/faceVerificationContent';
import type {
  StartFaceVerificationResponse,
  UaeKycJourneyResult,
  UaeKycStatusCodes,
} from '@/types';

const { outcomes } = faceVerificationContent;

/**
 * The journey token from the start call, or null when the service did not
 * report success or sent no token: the SDK must not be started without one.
 */
export const readJourneyToken = (response: StartFaceVerificationResponse): string | null => {
  const token = response.success ? response.data?.journeyToken?.trim() : undefined;
  return token ? token : null;
};

/**
 * What the screen does with the SDK's result:
 * - `success`: the journey completed; the service confirms it next.
 * - `retry`: show the message and offer Try again with a new token.
 * - `blocked`: UAEKYC refuses further attempts; no retry.
 */
export type FaceVerificationOutcome =
  | { kind: 'success'; message: string }
  | { kind: 'retry'; message: string }
  | { kind: 'blocked'; message: string };

/**
 * Maps the SDK's numeric status onto an outcome. The codes come from the
 * loaded SDK's own `Status` object. `RuleRejected` and `Unknown` are not in
 * the integration document; until UAEKYC says otherwise they are retryable.
 */
export const toFaceVerificationOutcome = (
  result: UaeKycJourneyResult,
  Status: UaeKycStatusCodes,
): FaceVerificationOutcome => {
  switch (result.status) {
    case Status.Success:
      return { kind: 'success', message: outcomes.success };
    case Status.Blocked:
      return { kind: 'blocked', message: outcomes.blocked };
    case Status.FaceVerificationFailed:
      return { kind: 'retry', message: outcomes.faceFailed };
    case Status.DocumentVerificationFailed:
      return { kind: 'retry', message: outcomes.documentFailed };
    case Status.Cancelled:
      return { kind: 'retry', message: outcomes.cancelled };
    case Status.Expired:
      return { kind: 'retry', message: outcomes.expired };
    default:
      return { kind: 'retry', message: outcomes.error };
  }
};

/**
 * The name of an SDK code, for logs: an `ErrorCode` such as `GestureChallenge`,
 * or a `Status` such as `Error`.
 */
export const errorCodeName = (
  code: number | undefined,
  ErrorCode: Readonly<Record<string, number>>,
): string | undefined =>
  code === undefined
    ? undefined
    : Object.keys(ErrorCode).find((name) => ErrorCode[name] === code);
