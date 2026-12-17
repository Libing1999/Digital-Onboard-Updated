/** Copy for the OTP screen shown after the email link is verified. */
export const verifyEmailContent = {
  title: 'Verify OTP',
  introPrefix: 'Enter the code sent to',
  /** Shown when no number is known, e.g. the tab was reloaded. */
  fallbackDestination: 'your registered mobile number',
  codeLabel: 'Verification Code',
  codeLength: 6,
  expiryTemplate: 'OTP expires in {countdown}',
  expiredMessage: 'This code has expired.',
  resendLabel: 'Send code again',
  resendingLabel: 'Sending…',
  /** Shown once every resend has been used. */
  resendExhausted: 'You have used all your attempts. Please start again.',
  /**
   * Three codes in total: the one sent with the email link, plus two resends.
   */
  maxResends: 2,
  invalidLength: 'Please enter a valid 6-digit OTP.',
  /** Only used if the API did not send an expiry with the verification. */
  fallbackExpirySeconds: 180,
  submitLabel: 'Verify',
  submittingLabel: 'Verifying…',
} as const;

export const buildExpiryMessage = (countdown: string): string =>
  verifyEmailContent.expiryTemplate.replace('{countdown}', countdown);
