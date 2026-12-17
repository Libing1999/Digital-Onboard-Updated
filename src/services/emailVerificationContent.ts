/** Copy for the "Check your email" confirmation screen. */
export const emailVerificationContent = {
  title: 'Check your email',
  /** Placeholder address - the real one would come from the previous step. */
  maskedEmail: 'az******12@email.com',
  descriptionTemplate:
    'We just sent a verification link to {email} we need to verify your email to continue.',
} as const;

export const buildVerificationMessage = (maskedEmail: string): string =>
  emailVerificationContent.descriptionTemplate.replace('{email}', maskedEmail);
