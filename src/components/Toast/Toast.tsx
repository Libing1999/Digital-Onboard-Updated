import { Check, X } from 'lucide-react';
import { useEffect } from 'react';

import { cx } from '@/utils/classNames';

export type ToastVariant = 'success' | 'error';

export interface ToastProps {
  message: string;
  variant?: ToastVariant;
  onDismiss: () => void;
  /** Milliseconds before it closes itself; 0 keeps it open. */
  duration?: number;
  /** Label for the close button. */
  dismissLabel?: string;
}

/** Transient confirmation, pinned to the top-right of the viewport. */
export function Toast({
  message,
  variant = 'success',
  onDismiss,
  duration = 5000,
  dismissLabel = 'Dismiss notification',
}: ToastProps) {
  useEffect(() => {
    if (duration <= 0) {
      return;
    }

    const timer = setTimeout(onDismiss, duration);

    return () => {
      clearTimeout(timer);
    };
  }, [duration, onDismiss]);

  return (
    <div
      className="pointer-events-none fixed right-5 top-5 z-50 flex max-w-[min(24rem,calc(100vw-2rem))] flex-col gap-3 max-xs:inset-x-4 max-xs:top-4 max-xs:max-w-none"
      role="status"
      aria-live="polite"
    >
      <div
        className={cx(
          'pointer-events-auto flex animate-toast-in items-start gap-3 rounded-field border bg-surface px-4 py-3 shadow-card',
          variant === 'success' ? 'border-success-line' : 'border-danger-line',
        )}
      >
        <span
          className={cx(
            'mt-[0.05rem] flex size-5 shrink-0 items-center justify-center rounded-full text-white [&>svg]:size-3 [&>svg]:stroke-[3]',
            variant === 'success' ? 'bg-success' : 'bg-danger',
          )}
          aria-hidden="true"
        >
          <Check />
        </span>
        <p className="flex-1 text-form leading-snug text-ink">{message}</p>
        <button
          className="flex shrink-0 cursor-pointer border-0 bg-transparent p-0 text-muted transition-colors duration-150 hover:text-ink [&>svg]:size-3.5"
          onClick={onDismiss}
          type="button"
        >
          <X aria-hidden="true" />
          <span className="sr-only">{dismissLabel}</span>
        </button>
      </div>
    </div>
  );
}
