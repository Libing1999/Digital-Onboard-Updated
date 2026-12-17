/** The copy of one confirmation screen: a title, a heading, then the details. */
export interface ApplicationSubmittedCopy {
  title: string;
  heading: string;
  paragraphs: readonly string[];
}

/**
 * Copy for the confirmation screen shown once the declaration is acknowledged.
 * Every case shares the layout; only the wording differs.
 */
export const applicationSubmittedContent: Readonly<
  Record<'individual' | 'corporate' | 'corporateAwaitingApproval', ApplicationSubmittedCopy>
> = {
  individual: {
    title: 'You are all set!',
    heading: 'Thank you for your Prepaid Card application.',
    paragraphs: [
      'We are currently reviewing your request.',
      'Once approved, our courier partner will contact you within 3 working days to arrange the delivery of your card.',
    ],
  },
  corporate: {
    title: 'You are all set!',
    heading: 'Thank you for submitting your Prepaid Card onboarding application.',
    paragraphs: [
      'Our team is currently reviewing the information provided and will contact you if any additional details are required.',
    ],
  },
  /** Corporate, when the submit answers `authorizer_approval_required: "Y"`. */
  corporateAwaitingApproval: {
    title: 'You are all set!',
    heading: 'Thank you for initiating your card request.',
    paragraphs: [
      'Your authorized signatory will receive an email shortly to approve the request, enabling us to complete the application process.',
    ],
  },
};