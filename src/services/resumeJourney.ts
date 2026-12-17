import { paths } from '@/routes/paths';
import { fetchCompanyFunding } from '@/services/api/onboardingApi';
import { isCorporateJourney } from '@/services/sessionCodes';

/**
 * Where an applicant rejoins the journey, keyed by the stage they finished.
 *
 * Every table below is keyed by a step the service says was *finished*, so
 * each points at the screen after it - e.g. `VERIFICATION` (EID Details done)
 * opens Financial Details. An unknown or missing value falls back to the start
 * of the post-OTP journey rather than stranding anyone.
 */

/**
 * Individual journey, by `application_stage`. The service has spelt the
 * additional-details stage `ADDITINAL_DETAILS`; both spellings are mapped.
 */
const stageDestinations: Readonly<Record<string, string>> = {
  CAPTURED: paths.identityVerification,
  PERSONAL_INFO: paths.identityVerification,
  VERIFICATION: paths.financialDetails,
  FINANCIAL_DETAILS: paths.additionalDetails,
  ADDITIONAL_DETAILS: paths.cardDetails,
  ADDITINAL_DETAILS: paths.cardDetails,
  CARD_DETAILS: paths.review,
  SUBMITTED: paths.applicationSubmitted,
};

/**
 * Corporate journey, by `application_stage`: only used when the service sends
 * no `corporate_journey_step`.
 */
const corporateStageDestinations: Readonly<Record<string, string>> = {
  CAPTURED: paths.identityVerification,
  PERSONAL_INFO: paths.identityVerification,
  VERIFICATION: paths.companyDetails,
  CARD_DETAILS: paths.companyFunding,
  SUBMITTED: paths.applicationSubmitted,
};

/**
 * Corporate journey, by `corporate_journey_step`. After funding, the next
 * screen depends on its "are you an authorised signatory" answer, which the
 * step does not carry: `resumePathForApplicant` reads it back. Funding itself
 * is the fallback here, as it reads its saved answers and Continue routes on.
 */
const corporateStepDestinations: Readonly<Record<string, string>> = {
  VERIFICATION: paths.companyDetails,
  COMPANY_DETAILS: paths.companyBusinessInformation,
  COMPANY_BUSINESS: paths.uploadCompanyDocuments,
  COMPANY_DOCUMENT: paths.cardDetails,
  COMPANY_DOCUMENTS: paths.cardDetails,
  CARD_DETAILS: paths.companyFunding,
  COMPANY_FUNDING: paths.companyFunding,
  AUTHORIZER_DETAILS: paths.review,
};

/**
 * Authoriser journey, by `authorizer_journey_step`. Their company documents
 * lead to their own FATCA screen, whose save is `COMPANY_FUNDING`.
 */
const authorizerStepDestinations: Readonly<Record<string, string>> = {
  VERIFICATION: paths.companyDetails,
  COMPANY_DETAILS: paths.companyBusinessInformation,
  COMPANY_BUSINESS: paths.uploadCompanyDocuments,
  COMPANY_DOCUMENTS: paths.authorizerFatca,
  COMPANY_DOCUMENT: paths.authorizerFatca,
  COMPANY_FUNDING: paths.review,
};

const keyOf = (value: string | null | undefined): string => value?.trim().toUpperCase() ?? '';

/**
 * The screen to open after the OTP has been accepted, for an applicant. A
 * corporate applicant's `corporate_journey_step` wins when the service sends
 * one; otherwise `application_stage` decides.
 */
export const journeyPathForStage = (
  stage: string | null | undefined,
  corporateStep?: string | null,
): string => {
  const step = keyOf(corporateStep);
  if (step) {
    return corporateStepDestinations[step] ?? paths.identityVerification;
  }

  const destinations = isCorporateJourney() ? corporateStageDestinations : stageDestinations;
  return destinations[keyOf(stage)] ?? paths.identityVerification;
};

/**
 * As `journeyPathForStage`, but a corporate applicant who had finished the
 * funding step goes on by their answer there: "No" to being an authorised
 * signatory opens the signatory screen, "Yes" the review. The answer is read
 * from the funding read-back; if that fails, the funding screen opens instead.
 */
export const resumePathForApplicant = async (
  stage: string | null | undefined,
  corporateStep?: string | null,
): Promise<string> => {
  if (keyOf(corporateStep) !== 'COMPANY_FUNDING') {
    return journeyPathForStage(stage, corporateStep);
  }

  try {
    const response = await fetchCompanyFunding();
    const answer = keyOf(response.data?.applicant_is_authorised_signatory);

    if (response.status === 'SUCCESS' && (answer === 'Y' || answer === 'N')) {
      return answer === 'N' ? paths.authorisedSignatory : paths.review;
    }
  } catch {
    /* unreachable or refused - the funding screen below asks again */
  }

  return paths.companyFunding;
};

/** The screen to open after the authoriser's OTP has been accepted. */
export const authorizerPathForStep = (step: string | null | undefined): string =>
  authorizerStepDestinations[keyOf(step)] ?? paths.identityVerification;