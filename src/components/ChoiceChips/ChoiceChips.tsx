import { useId } from 'react';

import type { SelectOption } from '@/components/SelectInput/SelectInput';
import { cx } from '@/utils/classNames';

export interface ChoiceChipsProps {
  /** Question shown above the chips. */
  legend: string;
  /** Shared radio group name. */
  name: string;
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
  /** Keeps the legend for assistive technology only. */
  hiddenLegend?: boolean;
  /** Validation message for the group. */
  error?: string | undefined;
  className?: string;
}

const chipClasses = [
  'inline-flex min-w-[3.875rem] cursor-pointer items-center justify-center rounded-full',
  'border border-transparent bg-chip px-4 py-2 text-form text-ink',
  'transition-[background-color,border-color,color] duration-150 hover:bg-chip-hover',
  'peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white',
  'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
  'group-aria-[invalid=true]:border-danger',
].join(' ');

/** Pill-shaped, single-choice radio group (used for gender on this screen). */
export function ChoiceChips({
  legend,
  name,
  options,
  value,
  onChange,
  hiddenLegend = false,
  error,
  className,
}: ChoiceChipsProps) {
  const errorId = useId();

  return (
    <fieldset
      className={cx('group min-w-0 border-0 p-0', className)}
      {...(error ? { 'aria-describedby': errorId, 'aria-invalid': true } : {})}
    >
      <legend className={hiddenLegend ? 'sr-only' : 'mb-2 p-0 text-xs font-medium text-ink'}>
        {legend}
      </legend>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => (
          <label key={option.value}>
            <input
              checked={value === option.value}
              className="peer sr-only"
              name={name}
              onChange={() => {
                onChange(option.value);
              }}
              type="radio"
              value={option.value}
            />
            <span className={chipClasses}>{option.label}</span>
          </label>
        ))}
      </div>
      {error ? (
        <p className="mt-2 text-note text-danger" id={errorId}>
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
