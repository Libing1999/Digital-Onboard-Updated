/** Copy for the page the "resume your application" email link opens. */
export const resumeContent = {
  verifyingTitle: 'Resuming your application',
  verifyingMessage: 'Please wait while we check your link.',
  successTitle: 'Welcome back',
  /** How long the confirmation stays up before the OTP screen opens. */
  successHandoffMs: 3000,
  missingTokenTitle: 'Resume link is invalid or missing.',
  missingTokenMessage: 'Open the link from the email we sent you to continue your application.',
  failedTitle: 'We could not resume your application.',
  failedMessage: 'The resume link is invalid or expired.',
  restartLabel: 'Start again',
} as const;
