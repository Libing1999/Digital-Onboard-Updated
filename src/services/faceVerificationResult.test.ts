import { describe, expect, it } from 'vitest';

import { readJourneyToken, toFaceVerificationOutcome } from './faceVerificationResult';

/** As shipped in Web SDK v3.10.0. */
const Status = {
  Cancelled: 0,
  DocumentVerificationFailed: 1,
  FaceVerificationFailed: 2,
  Expired: 3,
  Error: 4,
  Success: 5,
  Unknown: 6,
  Blocked: 7,
  RuleRejected: 8,
};

describe('readJourneyToken', () => {
  it('reads the token from a successful start reply', () => {
    expect(
      readJourneyToken({
        success: true,
        message: 'Journey Token has been created successfully',
        data: { journeyToken: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', expiresAt: 1699209856789 },
      }),
    ).toBe('a1b2c3d4-e5f6-7890-abcd-ef1234567890');
  });

  it('gives null when the service reports failure, even with a token', () => {
    expect(readJourneyToken({ success: false, data: { journeyToken: 'token' } })).toBeNull();
  });

  it('gives null when the token is missing or blank', () => {
    expect(readJourneyToken({ success: true })).toBeNull();
    expect(readJourneyToken({ success: true, data: null })).toBeNull();
    expect(readJourneyToken({ success: true, data: { journeyToken: ' ' } })).toBeNull();
  });
});

describe('toFaceVerificationOutcome', () => {
  it.each([
    [Status.Success, 'success'],
    [Status.Blocked, 'blocked'],
    [Status.FaceVerificationFailed, 'retry'],
    [Status.DocumentVerificationFailed, 'retry'],
    [Status.Cancelled, 'retry'],
    [Status.Expired, 'retry'],
    [Status.Error, 'retry'],
    [Status.Unknown, 'retry'],
    [Status.RuleRejected, 'retry'],
  ])('maps status %i to %s', (status, kind) => {
    const outcome = toFaceVerificationOutcome({ status, message: 'UAEKYC wording' }, Status);
    expect(outcome.kind).toBe(kind);
    expect(outcome.message).not.toContain('UAEKYC wording');
  });
});
