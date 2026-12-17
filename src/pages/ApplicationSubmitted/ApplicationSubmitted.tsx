import { Check } from 'lucide-react';
import { useLocation } from 'react-router-dom';

import { Card } from '@/components/Card/Card';
import { Container } from '@/components/Container/Container';
import { applicationSubmittedContent } from '@/services/applicationSubmittedContent';
import { isAuthorizerJourney } from '@/services/authorizerSession';
import { isCorporateJourney } from '@/services/sessionCodes';

/** The design's success green, shared by the tick and the title. */
const SUCCESS_GREEN = '#3dba6f';

/** What the declaration step passes along in the route state. */
export interface ApplicationSubmittedState {
  /** The corporate submit answered `authorizer_approval_required: "Y"`. */
  awaitingAuthorizerApproval?: boolean;
}

/** Which wording to show: by journey, and for corporate by the submit's answer. */
const copyKey = (
  state: ApplicationSubmittedState | null,
): keyof typeof applicationSubmittedContent => {
  // The authoriser's confirm completes the corporate application.
  if (isAuthorizerJourney()) {
    return 'corporate';
  }
  if (!isCorporateJourney()) {
    return 'individual';
  }
  return state?.awaitingAuthorizerApproval === true ? 'corporateAwaitingApproval' : 'corporate';
};

/**
 * Last screen of the journey: the application is submitted, so there is
 * nothing left to do here and no action is offered. Every case shares the
 * layout; the wording is picked by journey and, on the corporate journey, by
 * whether the authorised signatory still has to approve the request.
 */
export function ApplicationSubmitted() {
  const location = useLocation();
  const { title, heading, paragraphs } =
    applicationSubmittedContent[copyKey(location.state as ApplicationSubmittedState | null)];

  return (
    <Container className="image-canvas flex flex-1 items-center justify-center py-24 max-md:py-12">
      <Card
        as="section"
        padding="none"
        className="w-full max-w-[24rem] rounded-panel px-6 pt-7 pb-8 text-center"
      >
        {/* Green circle with a white tick and a soft glow. */}
        <div className="flex justify-center">
          <div
            aria-hidden="true"
            className="flex size-16 items-center justify-center rounded-full"
            style={{
              backgroundColor: SUCCESS_GREEN,
              boxShadow: '0 8px 24px rgba(61, 186, 111, 0.35)',
            }}
          >
            <Check className="size-8 text-white" strokeWidth={3} />
          </div>
        </div>

        <h1 className="mt-5 text-[1.375rem] font-medium leading-tight" style={{ color: SUCCESS_GREEN }}>
          {title}
        </h1>

        <hr className="mt-8 border-line" />

        <div role="status">
          <p className="mx-auto mt-8 max-w-[19rem] text-[0.9375rem] font-medium leading-relaxed text-ink">
            {heading}
          </p>

          <div className="mx-auto mt-6 flex max-w-[18rem] flex-col gap-4">
            {paragraphs.map((paragraph) => (
              <p className="text-note leading-relaxed text-body" key={paragraph}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </Card>
    </Container>
  );
}