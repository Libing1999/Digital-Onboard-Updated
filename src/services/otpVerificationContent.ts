/**
 * Copy for the two OTP screens: the code emailed by the start call, then the
 * code texted once that one is accepted. Both screens are the same card, so
 * only the wording that names the destination differs.
 */
export const otpVerificationContent = {
  email: {
    title: 'Verify Email',
    introPrefix: 'Enter the code sent to',
    /** Shown when no address is known, e.g. the tab was reloaded. */
    fallbackDestination: 'your registered email address',
    /** Confirmation toast, used when the service sends no wording of its own. */
    successMessage: 'Email verified. A code has been sent to your mobile number.',
  },
  mobile: {
    title: 'Verify Phone Number',
    introPrefix: 'Enter the code sent to',
    /** Shown when no number is known, e.g. the tab was reloaded. */
    fallbackDestination: 'your registered mobile number',
    /**
     * Shown once the application has been created. Our own wording, not the
     * service's: it has to point the applicant at the forms still to come.
     */
    successMessage:
      'Application created successfully! Please complete the remaining forms to proceed.',
    /** A resumed application creates nothing, so it gets its own confirmation. */
    resumedMessage: 'Mobile number verified.',
  },
  codeLabel: 'Verification Code',
  codeLength: 6,
  /** The wait before Resend OTP can be pressed. */
  expiryTemplate: 'Get a code in ({countdown})',
  resendLabel: 'Resend OTP',
  resendingLabel: 'Sending…',
  /** Shown once every resend has been used. */
  resendExhausted: 'You have used all your attempts. Please start again.',
  /** Three codes in total: the one sent with the step, plus two resends. */
  maxResends: 2,
  invalidLength: 'Please enter a valid 6-digit OTP.',
  /** Seconds before Resend OTP can be pressed, after each code is sent. */
  resendWaitSeconds: 60,
  submitLabel: 'Verify',
  submittingLabel: 'Verifying…',
  /** Shown when the journey has been lost, so there is nothing to verify against. */
  missingJourney: 'Your session has timed out. Please start your application again.',
} as const;

export const buildExpiryMessage = (countdown: string): string =>
  otpVerificationContent.expiryTemplate.replace('{countdown}', countdown);