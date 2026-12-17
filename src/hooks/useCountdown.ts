import { useEffect, useState } from 'react';

/** `185` -> `03:05`. */
export const formatDuration = (totalSeconds: number): string => {
  const safe = Math.max(totalSeconds, 0);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export interface CountdownResult {
  secondsLeft: number;
  /** `mm:ss`, ready to render. */
  formatted: string;
  hasExpired: boolean;
}

/**
 * Counts down from `seconds`. Pass the expiry the API returned rather than a
 * hard-coded number.
 *
 * `restartKey` starts the clock again even when the duration is unchanged - a
 * re-issued code is usually valid for the same number of seconds as the last.
 *
 * The remaining time is derived from a deadline rather than decremented, so it
 * stays correct even if the interval is throttled in a background tab.
 */
export function useCountdown(seconds: number, restartKey: unknown = null): CountdownResult {
  const [deadline, setDeadline] = useState(() => Date.now() + seconds * 1000);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setDeadline(Date.now() + seconds * 1000);
    setNow(Date.now());
  }, [seconds, restartKey]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [deadline]);

  const secondsLeft = Math.max(Math.ceil((deadline - now) / 1000), 0);

  return {
    secondsLeft,
    formatted: formatDuration(secondsLeft),
    hasExpired: secondsLeft <= 0,
  };
}
