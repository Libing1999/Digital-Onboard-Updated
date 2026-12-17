import type { ComponentPropsWithRef } from 'react';

import { cx } from '@/utils/classNames';

export interface ToggleSwitchProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  label: string;
}

const trackClasses = [
  'relative h-4.5 w-8.5 shrink-0 rounded-full bg-switch-off transition-colors duration-200',
  'group-has-[:checked]:bg-primary',
  'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
].join(' ');

const knobClasses =
  'absolute left-0.5 top-0.5 size-3.5 rounded-full bg-surface shadow-[0_1px_2px_rgb(17_24_39/0.25)] transition-transform duration-200 group-has-[:checked]:translate-x-4';

/** Question on the left, switch on the right - matches the reference row. */
export function ToggleSwitch({ label, className, ...inputProps }: ToggleSwitchProps) {
  return (
    <label
      className={cx(
        'group flex max-w-72 cursor-pointer items-center justify-between gap-4',
        className,
      )}
    >
      <span className="text-form font-medium text-ink">{label}</span>
      <input className="peer sr-only" type="checkbox" {...inputProps} />
      <span className={trackClasses} aria-hidden="true">
        <span className={knobClasses} />
      </span>
    </label>
  );
}
