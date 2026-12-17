/** Copy for the "Tell us about yourself" step. Kept out of the components. */
export const personalDetailsContent = {
  heading: "Let's Get Started",
  /** Product this journey applies for, shown under the heading. */
  product: 'Abu Dhabi Pay Excellence Corporate Card',
  title: 'Tell us about yourself',
  description:
    'Please provide the following information below to continue with your application. Please ensure you have your ID ready and prepare for a liveness check to complete this process.',
  fields: {
    title: { label: 'Title', placeholder: 'Please select the title' },
    fullName: {
      label: 'Full Name',
      hint: 'Please enter your full name (As per the Emirates ID)',
    },
    email: {
      label: 'Email Address',
      hint: 'Your application reference number will be sent to this email',
    },
    mobileNumber: { label: 'Mobile Number', dialCode: '+971', countryName: 'United Arab Emirates' },
  },
  /** The puzzle below the mobile number, checked by the service on submit. */
  captcha: {
    label: 'Captcha',
    placeholder: 'Enter the characters',
    /** Accessible name of the image, which carries no readable text of its own. */
    imageLabel: 'Security check image',
    refreshLabel: 'Get a new image',
    loading: 'Loading the security check…',
    failure: 'We could not load the security check. Please try again.',
    /**
     * Shown in place of the service's own wording when it rejects the answer,
     * so the applicant is told what to do rather than what the code was.
     */
    invalid:
      'The characters you entered do not match the image. Please try again with new code displayed.',
  },
  actions: { back: 'Back', continue: 'Continue', submitting: 'Submitting…' },
} as const;