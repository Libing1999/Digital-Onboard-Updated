/** Copy for the page the email verification link opens. */
export const emailTokenContent = {
  verifyingTitle: 'Verifying your email',
  verifyingMessage: 'Please wait while we confirm your verification link.',
  successTitle: 'Email verified',
  /** How long the confirmation stays up before the OTP screen opens. */
  successHandoffMs: 3000,
  missingTokenTitle: 'Verification link is invalid or missing.',
  missingTokenMessage: 'Open the link from the email we sent you to continue your application.',
  failedTitle: 'Email verification failed.',
  failedMessage: 'The verification link is invalid or expired.',
  restartLabel: 'Start again',
} as const;
