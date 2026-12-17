import idBackImage from '@/assets/images/id-back-placeholder.svg';
import idFrontImage from '@/assets/images/id-front-placeholder.svg';
import livenessImage from '@/assets/images/liveness-check-placeholder.svg';

export interface IdentityCaptureStep {
  id: string;
  image: string;
  caption: string;
}

/** Copy for the "Verify your identity" step. */
export const identityVerificationContent = {
  title: 'Verify your identity',
  panelIntro:
    'Take a picture of the front and back of your Emirates ID, and get ready for a video selfie.',
  captureSteps: [
    { id: 'id-front', image: idFrontImage, caption: 'Capture the front of your Emirates ID' },
    { id: 'id-back', image: idBackImage, caption: 'Capture the back of your Emirates ID' },
    { id: 'liveness', image: livenessImage, caption: 'Prepare for liveliness check' },
  ] satisfies readonly IdentityCaptureStep[],
  notes: ["Please remove glasses, mask or face coverings and ensure you're in a well lit area."],
  submitLabel: 'Upload Documents',
} as const;