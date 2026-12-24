import { Camera, Lightbulb, ScanLine } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { Stepper } from '@/components/Stepper/Stepper';
import { UAE_KYC_CONTAINER_ID, useFaceVerification } from '@/hooks/useFaceVerification';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import {
  faceVerificationContent,
  type FaceVerificationTipIcon,
} from '@/services/faceVerificationContent';
import { getJourneySteps, verificationStageStatuses } from '@/services/onboardingJourney';
import { cx } from '@/utils/classNames';

import { DemoCameraPreview } from './DemoCameraPreview';

const { intro, scan, actions, demo } = faceVerificationContent;

const tipIcons: Record<FaceVerificationTipIcon, ReactNode> = {
  lighting: <Lightbulb />,
  frame: <ScanLine />,
  accessories: <Camera />,
};

/** The loading panel and the camera panel share one size, so nothing jumps. */
const scanPanelSize = 'h-[40rem] w-full max-md:h-[calc(100dvh-8rem)] max-md:min-h-[30rem]';

const headingClasses =
  'text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]';

export interface FaceVerificationProps {
  /** Returns to the previous screen. Leaving also stops the camera. */
  onBack?: () => void;
  /** Runs once the face check has passed. */
  onContinue?: () => void;
}

/**
 * Verification / Verify identity: the live face check, run by the UAEKYC Web
 * SDK inside this page. Three views, one route:
 *
 * 1. "Verify Your Identity": the tips and Start (also shown, with the error,
 *    after a failed attempt).
 * 2. "Scan your Face", loading: while the token is fetched and the SDK loads.
 * 3. "Scan your Face", camera: the SDK's own camera view in the dark panel.
 */
export function FaceVerification({ onBack, onContinue }: FaceVerificationProps) {
  const { phase, message, start } = useFaceVerification();
  /** `onContinue` is rebuilt on every render of the route table; move on once. */
  const hasContinuedRef = useRef(false);

  // A passed check moves straight on to the next screen.
  useEffect(() => {
    if (phase === 'success' && !hasContinuedRef.current) {
      hasContinuedRef.current = true;
      onContinue?.();
    }
  }, [onContinue, phase]);

  const isLoading = phase === 'starting' || phase === 'success';
  const isCapturing = phase === 'capturing';
  /** Development only: the SDK stopped at its handshake; the demo camera is shown. */
  const isDemo = phase === 'demo';
  const isScanView = isLoading || isCapturing || isDemo;
  const isFailure = phase === 'retry' || phase === 'blocked' || phase === 'unsupported';
  const canStart = phase === 'idle' || phase === 'retry';

  return (
    <JourneyLayout
      rail={
        <Stepper
          activeStepId="verification"
          activeSubStepId="verify-identity"
          stepStatuses={verificationStageStatuses}
          steps={getJourneySteps()}
        />
      }
    >
      <Card as="section" padding="step">
        {isScanView ? (
          <h1 className={headingClasses}>{scan.title}</h1>
        ) : (
          <>
            <h1 className={headingClasses}>{intro.title}</h1>
            <p className="mt-1.5 text-note text-body">{intro.subtitle}</p>
          </>
        )}

        {isFailure && message ? (
          <div className="mt-6" role="alert">
            <p className="rounded-field border border-danger-line bg-danger-surface px-4 py-3 text-form text-danger">
              {message}
            </p>
          </div>
        ) : null}

        {/* 1. Tips and Start */}
        {isScanView ? null : (
          <Card
            className="mt-6 flex min-h-[32rem] items-center justify-center max-md:min-h-0"
            variant="subtle"
          >
            <div className="flex items-center gap-16 max-md:flex-col max-md:gap-8">
              <div className="flex h-70 w-58 shrink-0 items-center justify-center rounded-[50%] bg-surface max-xs:h-56 max-xs:w-46">
                <img alt="" className="h-[78%] w-auto" src={intro.image} />
              </div>

              <div className="w-full max-w-sm">
                <ul className="list-none space-y-3 p-0">
                  {intro.tips.map((tip) => (
                    <li className="flex items-start gap-3 text-note text-ink" key={tip.icon}>
                      <span
                        aria-hidden="true"
                        className="mt-px flex shrink-0 text-body [&>svg]:size-4.5"
                      >
                        {tipIcons[tip.icon]}
                      </span>
                      {tip.text}
                    </li>
                  ))}
                </ul>

                {canStart ? (
                  <Button
                    className="mt-8 w-full max-w-[16rem] max-md:max-w-none"
                    onClick={() => {
                      start();
                    }}
                  >
                    {phase === 'retry' ? actions.retry : actions.start}
                  </Button>
                ) : null}
              </div>
            </div>
          </Card>
        )}

        {/* 2. Loading, before the camera opens */}
        {isLoading ? (
          <Card
            className={cx('mt-6 flex flex-col items-center justify-center', scanPanelSize)}
            variant="subtle"
          >
            <div className="flex flex-col items-center gap-6" role="status">
              <p className="text-note text-ink">{scan.loading}</p>
              <span
                aria-hidden="true"
                className="size-9 animate-spin rounded-full border-[3px] border-primary/15 border-t-primary"
              />
            </div>
          </Card>
        ) : null}

        {/*
          3. The camera. The SDK mounts its iframe in this element and toggles
          its display itself. React renders nothing inside it, and it stays in
          the page so the SDK can find it by id; the wrapper hides it outside
          capture.
        */}
        <div className={cx('mt-6', !isCapturing && 'hidden')}>
          <div
            className={cx('overflow-hidden rounded-panel bg-black', scanPanelSize)}
            id={UAE_KYC_CONTAINER_ID}
          />
        </div>

        {/* Development only: what the SDK said, and the portal's demo camera. */}
        {isDemo ? (
          <>
            <div className="mt-6 rounded-field border border-primary/20 bg-primary/5 px-4 py-3 text-note text-ink">
              <p>{demo.banner}</p>
              {message ? (
                <p className="mt-2 break-words text-muted">
                  <span className="font-medium text-ink">{demo.sdkResultLabel}</span> {message}
                </p>
              ) : null}
            </div>
            <DemoCameraPreview className={cx('mt-6', scanPanelSize)} />
          </>
        ) : null}

        {isScanView && !isDemo ? null : (
          <div className="mt-6 flex justify-end gap-3 max-xs:flex-col-reverse [&>button]:min-w-22">
            <Button onClick={onBack} variant="outline">
              {actions.back}
            </Button>
            {isDemo ? (
              <Button
                onClick={() => {
                  start();
                }}
              >
                {actions.retry}
              </Button>
            ) : null}
          </div>
        )}
      </Card>
    </JourneyLayout>
  );
}
