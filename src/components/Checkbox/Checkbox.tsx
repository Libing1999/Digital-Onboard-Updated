import { Check } from 'lucide-react';
import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cx } from '@/utils/classNames';

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  /** Text beside the box; wraps over as many lines as it needs. */
  label: ReactNode;
}

const boxClasses = [
  'mt-px flex size-4 shrink-0 items-center justify-center rounded-[3px] border border-field bg-surface',
  'transition-[background-color,border-color] duration-150',
  'peer-checked:border-brand-red peer-checked:bg-brand-red peer-checked:text-white',
  'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
  '[&>svg]:size-3 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100',
].join(' ');

/** Square check with a wrapping label, used for declarations and consents. */
export function Checkbox({ label, className, ...inputProps }: CheckboxProps) {
  return (
    <label className={cx('flex cursor-pointer items-start gap-3', className)}>
      <input className="peer sr-only" type="checkbox" {...inputProps} />
      <span className={boxClasses} aria-hidden="true">
        <Check strokeWidth={3} />
      </span>
      <span className="text-note leading-relaxed text-body">{label}</span>
    </label>
  );
}
