import type { ComponentPropsWithRef } from 'react';

import { UaeFlag } from '@/components/Icons/UaeFlag';
import { cx } from '@/utils/classNames';
import { fieldControl, fieldShell, fieldSurface } from '@/utils/styles';

export interface PhoneFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  /** International dialling prefix shown before the input. */
  dialCode: string;
  /** Country the flag and dial code belong to, for assistive technology. */
  countryName: string;
}

export function PhoneField({ dialCode, countryName, className, ...inputProps }: PhoneFieldProps) {
  return (
    <span className={cx(fieldShell, fieldSurface, className)}>
      <span className="flex h-full shrink-0 items-center gap-2 border-e border-field px-3 text-form text-ink">
        <span className="block w-5.5 overflow-hidden rounded-[2px] leading-none">
          <UaeFlag title={countryName} />
        </span>
        <span className="whitespace-nowrap">{dialCode}</span>
      </span>
      <input className={fieldControl} type="tel" inputMode="tel" {...inputProps} />
    </span>
  );
}
