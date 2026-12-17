import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cx } from '@/utils/classNames';
import { fieldControl, fieldIcon, fieldShell, fieldSurface } from '@/utils/styles';

export interface TextInputProps extends ComponentPropsWithRef<'input'> {
  /** Decorative icon rendered inside the trailing edge of the field. */
  trailingIcon?: ReactNode;
}

export function TextInput({
  trailingIcon,
  className,
  type = 'text',
  ...inputProps
}: TextInputProps) {
  return (
    <span className={cx(fieldShell, fieldSurface, className)}>
      <input className={cx(fieldControl, trailingIcon ? 'pe-2' : undefined)} type={type} {...inputProps} />
      {trailingIcon ? (
        <span className={fieldIcon} aria-hidden="true">
          {trailingIcon}
        </span>
      ) : null}
    </span>
  );
}
