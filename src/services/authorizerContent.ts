/** Copy for the authoriser journey: the link page, then Personal Information. */
export const authorizerContent = {
  /** The page the emailed link opens, while the link is checked. */
  link: {
    verifyingTitle: 'Opening the card request',
    verifyingMessage: 'Please wait while we check your link.',
    missingTitle: 'This approval link is invalid or incomplete.',
    missingMessage: 'Open the link from the email we sent you to review the card request.',
    failedTitle: 'We could not open this card request.',
    failedMessage: 'The approval link is invalid or has expired.',
  },
  personalInformation: {
    heading: 'Tell us about yourself',
    description: 'Please provide the following information below to continue with your application.',
    approval: {
      question:
        'An application was initiated for prepaid cards. Would you like to proceed with approval for card request?',
      prompt: 'Select from the below',
    },
    livenessNotice:
      'Please ensure you have your ID ready and prepare for a liveness check to complete this process.',
    fields: {
      title: { label: 'Title', placeholder: 'Please select the title' },
      fullName: {
        label: 'Full Name',
        hint: 'Please enter your full name (As per the Emirates ID)',
      },
      mobileNumber: {
        label: 'Mobile Number',
        hint: 'UAE numbers kick off with a 5.',
        dialCode: '+971',
        countryName: 'United Arab Emirates',
      },
    },
    actions: { back: 'Back', continue: 'Continue', submitting: 'Submitting...' },
    /** Prefix telling the authoriser which call failed. */
    failure: 'Submitting your details failed.',
    /** The accepted link did not say which application it was for. */
    missingApplication:
      'We could not find the application for this link. Please open the link from the email again.',
  },
} as const;