import faceMeshImage from '@/assets/images/face-mesh.svg';

export type FaceVerificationTipIcon = 'lighting' | 'frame' | 'accessories';

export interface FaceVerificationTip {
  icon: FaceVerificationTipIcon;
  text: string;
}

/**
 * Copy for the face verification step. UAEKYC's own `message` is never shown:
 * every outcome below has our own wording.
 */
export const faceVerificationContent = {
  /** The start screen, before the camera opens. */
  intro: {
    title: 'Verify Your Identity',
    subtitle: 'Verify your identity through facial recognition',
    image: faceMeshImage,
    tips: [
      { icon: 'lighting', text: 'Find a spot with good lighting' },
      { icon: 'frame', text: 'Keep your face clearly visible and in the center of the frame' },
      { icon: 'accessories', text: 'Remove any accessories like hats, masks, or glasses.' },
    ] satisfies readonly FaceVerificationTip[],
  },
  /** The loading and camera screens. */
  scan: {
    title: 'Scan your Face',
    /** While the token is fetched and the SDK loads, before the camera opens. */
    loading: 'Verifying your identity',
  },
  actions: {
    back: 'Back',
    start: 'Start',
    retry: 'Try again',
  },
  outcomes: {
    success: 'Your face and Emirates ID were captured successfully.',
    faceFailed: "We couldn't verify your face. Please try again in good light, facing the camera.",
    documentFailed:
      "We couldn't verify your Emirates ID. Please hold the card steady inside the frame and try again.",
    cancelled: 'Face verification was cancelled.',
    expired: 'Your session timed out. Please start again.',
    blocked: 'Too many attempts. Please try again later.',
    unsupported:
      "This browser or device can't run the face check. Please use the latest Chrome or Safari on a device with a camera.",
    error: 'Something went wrong during face verification. Please try again.',
    startFailed: "We couldn't start face verification. Please try again.",
  },
  /** Development only: demo mode, where the SDK runs with a dummy token. */
  demo: {
    banner:
      'Demo mode: the UAEKYC SDK loaded and ran with a dummy journey token, then stopped at its handshake with UAEKYC, as expected. The camera below is opened by the portal to show the capture screen. With a real token from /start, the SDK opens its own camera in this panel.',
    sdkResultLabel: 'What the SDK returned:',
    faceHint: 'Bring your face closer to fill the frame',
    requesting: 'Opening your camera…',
    denied: 'Camera access was blocked. Allow the camera in your browser settings and try again.',
    unavailable: "We couldn't open a camera on this device.",
  },
} as const;
