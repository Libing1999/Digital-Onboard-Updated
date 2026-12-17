import { ChevronDown } from 'lucide-react';
import type { ComponentPropsWithRef } from 'react';

import { cx } from '@/utils/classNames';
import { fieldControl, fieldShell, fieldSurface } from '@/utils/styles';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectInputProps extends Omit<ComponentPropsWithRef<'select'>, 'children'> {
  /** Greyed-out text shown while nothing is selected. */
  placeholder: string;
  /** Selectable options. */
  options?: readonly SelectOption[];
}

export function SelectInput({
  placeholder,
  options = [],
  className,
  defaultValue,
  ...selectProps
}: SelectInputProps) {
  // A controlled select must not also receive a defaultValue.
  const uncontrolled = selectProps.value === undefined ? { defaultValue: defaultValue ?? '' } : {};

  return (
    <span className={cx(fieldShell, fieldSurface, className)}>
      <select
        className={cx(
          fieldControl,
          'cursor-pointer appearance-none pe-2',
          // Keeps the disabled placeholder option muted while it is the value.
          'has-[option[value=""]:checked]:text-placeholder',
        )}
        {...uncontrolled}
        {...selectProps}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="flex items-center pe-3 text-placeholder [&>svg]:size-4.5" aria-hidden="true">
        <ChevronDown />
      </span>
    </span>
  );
}
