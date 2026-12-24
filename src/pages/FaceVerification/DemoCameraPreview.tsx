import { useEffect, useRef, useState } from 'react';

import { faceVerificationContent } from '@/services/faceVerificationContent';
import { cx } from '@/utils/classNames';

const { demo } = faceVerificationContent;

type CameraState = 'requesting' | 'live' | 'denied' | 'unavailable';

export interface DemoCameraPreviewProps {
  /** Size classes shared with the SDK's panel, so the two look alike. */
  className?: string;
}

/**
 * Development only. The front camera in the "Scan your Face" panel, with the
 * face oval and hint from the design, opened by the portal itself.
 *
 * It stands in for the SDK's camera view while there is no real journey token:
 * nothing is captured, recorded or sent anywhere. The stream is stopped when
 * the component unmounts.
 */
export function DemoCameraPreview({ className }: DemoCameraPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<CameraState>('requesting');

  useEffect(() => {
    let stream: MediaStream | null = null;
    /** StrictMode mounts twice: a stream that arrives after cleanup is stopped. */
    let cancelled = false;

    const open = async (): Promise<void> => {
      try {
        const opened = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });

        if (cancelled) {
          opened.getTracks().forEach((track) => {
            track.stop();
          });
          return;
        }

        stream = opened;
        if (videoRef.current) {
          videoRef.current.srcObject = opened;
        }
        setState('live');
      } catch (error) {
        if (cancelled) {
          return;
        }
        const denied = error instanceof DOMException && error.name === 'NotAllowedError';
        setState(denied ? 'denied' : 'unavailable');
      }
    };

    void open();

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => {
        track.stop();
      });
    };
  }, []);

  const notice =
    state === 'requesting'
      ? demo.requesting
      : state === 'denied'
        ? demo.denied
        : state === 'unavailable'
          ? demo.unavailable
          : null;

  return (
    <div
      className={cx(
        'flex items-center justify-center overflow-hidden rounded-panel bg-black',
        className,
      )}
    >
      <div className="relative h-[82%] w-[68%] overflow-hidden max-md:h-[88%] max-md:w-[92%]">
        {/* Mirrored, as a selfie preview is expected to be. */}
        <video
          aria-hidden="true"
          autoPlay
          className="absolute inset-0 size-full -scale-x-100 object-cover"
          muted
          playsInline
          ref={videoRef}
        />

        {state === 'live' ? (
          <>
            {/* The face oval; the shadow dims everything outside it. */}
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-[46%] aspect-[3/4] h-[64%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]"
            />
            <p className="absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-field bg-white px-6 py-2.5 text-xs font-medium text-primary max-xs:whitespace-normal max-xs:text-center">
              {demo.faceHint}
            </p>
          </>
        ) : null}

        {notice ? (
          <p
            className="absolute inset-0 flex items-center justify-center px-6 text-center text-note text-white"
            role={state === 'requesting' ? 'status' : 'alert'}
          >
            {notice}
          </p>
        ) : null}
      </div>
    </div>
  );
}
