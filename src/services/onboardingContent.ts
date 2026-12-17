import type { OnboardingIntroContent } from '@/types';
/**
 * Landing copy for the prepaid card onboarding journey.
 * Kept out of the components so it can later be swapped for a CMS/API response
 * without touching the presentation layer.
 */
export const getOnboardingIntroContent = (): OnboardingIntroContent => ({
  titleLines: ['Welcome to Government Solution', 'Prepaid Card Onboarding Journey'],
  subtitle: "For a smoother ride, Let's get your documents lined up:",
  ctaLabel: 'Get Started',
  applicantGroups: [
    {
      id: 'individual',
      title: 'Individual Applicant',
      requirements: [
        { id: 'individual-email', label: 'Email ID' },
        { id: 'individual-iban', label: 'IBAN Number' },
        { id: 'individual-eid', label: 'Emirates ID' },
        { id: 'individual-salary', label: 'Proof of Salary (For salaried applicant)' },
        {
          id: 'individual-trade-license',
          label: "Trade License & 3 months company's bank statement For self-employed applicant)",
        },
        { id: 'individual-sponsor-eid', label: "Sponsor's EID (for pensioner & dependent)" },
      ],
    },
    {
      id: 'corporate',
      title: 'Corporate Applicant',
      requirements: [
        { id: 'corporate-email', label: 'Email ID' },
        { id: 'corporate-trade-license', label: 'Trade License' },
        { id: 'corporate-eid', label: 'Emirates ID' },
        { id: 'corporate-incumbency', label: 'Incumbency Certificate for free zones' },
        { id: 'corporate-authorization', label: 'Authorization letter' },
        { id: 'corporate-utility', label: 'Latest Electricity Bill / Tenancy Contact' },
        {
          id: 'corporate-poa',
          label:
            'Power of Attorney / Board Resolution for authorized signatories / signature verification document',
        },
        { id: 'corporate-moa', label: 'Memorandum / Articles of Association' },
        { id: 'corporate-funding-iban', label: 'Funding Account IBAN' },
      ],
    },
  ],
});
