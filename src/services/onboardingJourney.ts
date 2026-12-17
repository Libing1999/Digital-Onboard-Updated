import { isAuthorizerJourney } from '@/services/authorizerSession';
import { isCorporateJourney } from '@/services/sessionCodes';
import type { JourneyStep, StepStatus } from '@/types';

/**
 * Steps of the journey in hand, in order: the authoriser's once their emailed
 * link has been accepted, otherwise the applicant's. Read on every render
 * rather than once at start-up, because the authoriser journey only begins
 * after the app has loaded.
 */
export const getJourneySteps = (): readonly JourneyStep[] =>
  isAuthorizerJourney() ? getAuthorizerJourneySteps() : getApplicantJourneySteps();

/**
 * Steps of the prepaid card onboarding journey, in order. The corporate
 * journey has no employment status or FATCA declaration: its company screens
 * take their place, under the same stage ids so the rail states below apply to
 * both journeys.
 */
const getApplicantJourneySteps = (): readonly JourneyStep[] => [
  {
    id: 'personal-information',
    label: 'Personal Information',
    subSteps: [{ id: 'basic-information', label: 'Basic Information' }],
  },
  { id: 'authentication', label: 'Authentication' },
  {
    id: 'verification',
    label: 'Verification',
    subSteps: [
      { id: 'eid-details', label: 'EID Details' },
      { id: 'verify-identity', label: 'Verify identity' },
    ],
  },
  isCorporateJourney()
    ? {
        id: 'financial-details',
        label: 'Company Details',
        subSteps: [{ id: 'company-details', label: 'Company Details' }],
      }
    : {
        id: 'financial-details',
        label: 'Financial Details',
        subSteps: [{ id: 'employment-status', label: 'Employment Status' }],
      },
  {
    id: 'additional-details',
    label: 'Additional Details',
    subSteps: isCorporateJourney()
      ? [
          { id: 'company-business-information', label: 'Business Information' },
          { id: 'upload-company-documents', label: 'Company Documents' },
          { id: 'card-details-address', label: 'Card and Address' },
          // The authoriser check screen, which also takes the signed FATCA form.
          { id: 'company-iban-authoriser', label: 'FATCA Declaration' },
        ]
      : [
          { id: 'fatca-declaration', label: 'FATCA Declaration' },
          { id: 'card-details-address', label: 'Card Details & Address' },
        ],
  },
  { id: 'review-details', label: 'Review Details' },
];

/**
 * Steps of the authoriser journey, as its design shows them. The ids match the
 * applicant's journey, so the same rail states apply.
 */
export const getAuthorizerJourneySteps = (): readonly JourneyStep[] => [
  {
    id: 'personal-information',
    label: 'Personal Information',
    subSteps: [{ id: 'basic-information', label: 'Basic Information' }],
  },
  { id: 'authentication', label: 'Authentication' },
  {
    id: 'financial-details',
    label: 'Company Details',
    subSteps: [{ id: 'company-details', label: 'Company Details' }],
  },
  {
    id: 'additional-details',
    label: 'Additional Details',
    subSteps: [
      { id: 'company-business-information', label: 'Business Information' },
      { id: 'upload-company-documents', label: 'Company Documents' },
      { id: 'authorizer-fatca', label: 'FATCA Declaration' },
    ],
  },
  { id: 'review-details', label: 'Review Details' },
];

/** Rail state shared by every screen of the verification stage. */
export const verificationStageStatuses: Readonly<Record<string, StepStatus>> = {
  'personal-information': 'complete',
  authentication: 'in-progress',
  verification: 'current',
};

/** Rail state for the financial details stage. */
export const financialStageStatuses: Readonly<Record<string, StepStatus>> = {
  'personal-information': 'complete',
  authentication: 'in-progress',
  verification: 'in-progress',
  'financial-details': 'current',
};

/** Rail state for the additional details stage. */
export const additionalStageStatuses: Readonly<Record<string, StepStatus>> = {
  'personal-information': 'complete',
  authentication: 'in-progress',
  verification: 'in-progress',
  'financial-details': 'in-progress',
  'additional-details': 'current',
};

/** Rail state on the declaration screen: every stage has been filled in. */
export const declarationStageStatuses: Readonly<Record<string, StepStatus>> = {
  'personal-information': 'complete',
  authentication: 'in-progress',
  verification: 'in-progress',
  'financial-details': 'in-progress',
  'additional-details': 'in-progress',
  'review-details': 'in-progress',
};

/** Rail state on the review screen: the last stage is the one in hand. */
export const reviewStageStatuses: Readonly<Record<string, StepStatus>> = {
  'personal-information': 'complete',
  authentication: 'in-progress',
  verification: 'in-progress',
  'financial-details': 'in-progress',
  'additional-details': 'in-progress',
  'review-details': 'current',
};