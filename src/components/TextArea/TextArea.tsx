import type { ComponentPropsWithRef } from 'react';

import { cx } from '@/utils/classNames';
import { fieldControl, fieldShell, fieldSurface } from '@/utils/styles';

export type TextAreaProps = ComponentPropsWithRef<'textarea'>;

/** Multi-line field, sharing the border and focus treatment of the inputs. */
export function TextArea({ className, rows = 2, ...textAreaProps }: TextAreaProps) {
  return (
    <span className={cx(fieldShell, fieldSurface, 'h-auto items-stretch', className)}>
      <textarea className={cx(fieldControl, 'resize-none py-2.5')} rows={rows} {...textAreaProps} />
    </span>
  );
}
