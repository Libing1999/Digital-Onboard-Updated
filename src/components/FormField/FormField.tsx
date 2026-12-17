import { useId, type ReactNode } from 'react';

import { cx } from '@/utils/classNames';

/** Props the field passes down to whichever control it wraps. */
export interface FieldControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
}

export interface FormFieldProps {
  label: string;
  /** Receives the generated id and hint/error wiring for the control. */
  children: (control: FieldControlProps) => ReactNode;
  /** Renders the muted "(optional)" suffix next to the label. */
  optional?: boolean;
  /** Muted suffix next to the label, e.g. "(if available)". */
  note?: string;
  /** Extra content rendered inline after the label text, e.g. an info icon. */
  labelAdornment?: ReactNode;
  /** Keeps the label for assistive technology only (the control carries a placeholder). */
  hiddenLabel?: boolean;
  /** Helper text rendered under the control and linked via aria-describedby. */
  hint?: string;
  /** Validation message; also marks the control as invalid. */
  error?: string | undefined;
  className?: string;
}

const noteClasses = 'font-normal whitespace-pre-wrap text-muted';

/** Label + control + hint/error, with ids wired up for accessibility. */
export function FormField({
  label,
  children,
  optional = false,
  note,
  labelAdornment,
  hiddenLabel = false,
  hint,
  error,
  className,
}: FormFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');

  const control: FieldControlProps = {
    id,
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
    ...(error ? { 'aria-invalid': true } : {}),
  };

  return (
    <div className={cx('flex max-w-72 flex-col', className)}>
      <label
        className={
          hiddenLabel ? 'sr-only' : 'mb-2 flex items-center text-xs font-medium text-ink'
        }
        htmlFor={id}
      >
        {label}
        {optional ? <span className={noteClasses}> (optional)</span> : null}
        {note ? <span className={noteClasses}> {note}</span> : null}
        {labelAdornment ? (
          <span className="ms-2 inline-flex items-center text-placeholder [&>svg]:size-3.5">
            {labelAdornment}
          </span>
        ) : null}
      </label>

      {children(control)}

      {hint ? (
        <p className="mt-2 text-note leading-snug text-hint" id={hintId}>
          {hint}
        </p>
      ) : null}

      {error ? (
        <p className="mt-2 text-note leading-snug text-danger" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}