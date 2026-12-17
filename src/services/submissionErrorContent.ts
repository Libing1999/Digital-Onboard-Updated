/**
 * Copy for the screen shown when capture-personal-info does not succeed.
 * The body text is whatever the API returned; only the framing lives here.
 */
export const submissionErrorContent = {
  title: 'We could not submit your application',
  /** Used only if the API gave no message at all. */
  fallbackMessage:
    'Something went wrong while creating your application. Please try again in a moment.',
  retryLabel: 'Try again',
} as const;
