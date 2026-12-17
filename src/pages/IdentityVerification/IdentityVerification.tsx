import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { InstructionStep } from '@/components/InstructionStep/InstructionStep';
import { Stepper } from '@/components/Stepper/Stepper';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import { identityVerificationContent } from '@/services/identityVerificationContent';
import { getJourneySteps, verificationStageStatuses } from '@/services/onboardingJourney';


const { title, panelIntro, captureSteps, notes, submitLabel } = identityVerificationContent;

export interface IdentityVerificationProps {
  /** Opens the document capture flow. */
  onUploadDocuments?: () => void;
}

/** Step 3 of the journey: "Verify your identity" (presentation only). */
export function IdentityVerification({ onUploadDocuments }: IdentityVerificationProps) {
  return (
    <JourneyLayout
      rail={
        <Stepper
          activeStepId="verification"
          activeSubStepId="eid-details"
          stepStatuses={verificationStageStatuses}
          steps={getJourneySteps()}
        />
      }
    >
      <Card as="section" padding="step">
        <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
          {title}
        </h1>

        <Card variant="subtle" className="mt-6">
          <p className="text-xs text-ink">{panelIntro}</p>

          <ul className="mt-8 flex list-none flex-wrap gap-8 p-0 max-md:mt-6 max-md:gap-6 max-xs:gap-4">
            {captureSteps.map((step) => (
              <InstructionStep caption={step.caption} image={step.image} key={step.id} />
            ))}
          </ul>

          <ul className="mt-10 list-none space-y-2 p-0 max-md:mt-8">
            {notes.map((note) => (
              <li className="text-note text-body" key={note}>
                {note}
              </li>
            ))}
          </ul>
        </Card>

        <div className="mt-6 flex justify-end">
          <Button onClick={onUploadDocuments}>{submitLabel}</Button>
        </div>
      </Card>
    </JourneyLayout>
  );
}