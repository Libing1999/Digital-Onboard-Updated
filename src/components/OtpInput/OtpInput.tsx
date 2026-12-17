import { useRef, type ChangeEvent, type ClipboardEvent, type KeyboardEvent } from 'react';

import { cx } from '@/utils/classNames';
import { stripNonDigits } from '@/utils/validation';

export interface OtpInputProps {
  /** Label shown above the boxes and used as the group's accessible name. */
  label: string;
  /** The code so far; shorter than `length` while it is being typed. */
  value: string;
  onChange: (value: string) => void;
  length?: number;
  name?: string;
  /** Character shown in an empty box. */
  placeholderDigit?: string;
  disabled?: boolean;
  /** Marks every box invalid, e.g. after a rejected code. */
  invalid?: boolean;
  'aria-describedby'?: string;
  className?: string;
}

const boxClasses = [
  'size-11 rounded-lg border border-otp bg-surface p-0 text-center text-lg text-body',
  'transition-[border-color,box-shadow] duration-150 outline-none',
  'placeholder:text-body hover:border-primary',
  'focus:border-primary focus:ring-[3px] focus:ring-primary/15',
  'aria-[invalid=true]:border-danger',
  'disabled:cursor-not-allowed disabled:opacity-60',
  'max-xs:size-9',
].join(' ');

/** Row of single-character boxes for a one-time code. Digits only. */
export function OtpInput({
  label,
  value,
  onChange,
  length = 6,
  name = 'otp',
  placeholderDigit = '0',
  disabled = false,
  invalid = false,
  className,
  ...ariaProps
}: OtpInputProps) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const focusBox = (index: number) => {
    inputsRef.current[Math.min(Math.max(index, 0), length - 1)]?.focus();
  };

  /** Replaces one position, keeping the rest of the code intact. */
  const setDigitAt = (index: number, digit: string) => {
    const next = value.padEnd(length, ' ').split('');
    next[index] = digit || ' ';
    onChange(next.join('').trimEnd().replace(/ /g, ''));
  };

  const handleChange = (index: number) => (event: ChangeEvent<HTMLInputElement>) => {
    const digits = stripNonDigits(event.target.value);

    if (!digits) {
      setDigitAt(index, '');
      return;
    }

    // Typing into the last filled box, or a pasted run, fills forwards.
    const merged = (value.slice(0, index) + digits).slice(0, length);
    onChange(merged);
    focusBox(merged.length);
  };

  const handleKeyDown = (index: number) => (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !value[index]) {
      event.preventDefault();
      onChange(value.slice(0, Math.max(index - 1, 0)));
      focusBox(index - 1);
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusBox(index - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const digits = stripNonDigits(event.clipboardData.getData('text')).slice(0, length);
    if (digits) {
      event.preventDefault();
      onChange(digits);
      focusBox(digits.length);
    }
  };

  return (
    <fieldset className={cx('min-w-0 border-0 p-0 text-center', className)} disabled={disabled}>
      <legend className="mb-3 w-full p-0 text-sm font-semibold text-ink">{label}</legend>
      <div className="flex flex-wrap justify-center gap-3 max-xs:gap-2">
        {Array.from({ length }, (_, index) => (
          <input
            aria-label={`Digit ${String(index + 1)} of ${String(length)}`}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            className={boxClasses}
            inputMode="numeric"
            key={index}
            maxLength={1}
            name={`${name}-${String(index + 1)}`}
            onChange={handleChange(index)}
            // Selecting on focus lets a filled box be typed over, so a rejected
            // code can be corrected without clearing it first.
            onFocus={(event) => {
              event.target.select();
            }}
            onKeyDown={handleKeyDown(index)}
            onPaste={handlePaste}
            placeholder={placeholderDigit}
            ref={(element) => {
              inputsRef.current[index] = element;
            }}
            type="text"
            value={value[index] ?? ''}
            {...(invalid ? { 'aria-invalid': true } : {})}
            {...ariaProps}
          />
        ))}
      </div>
    </fieldset>
  );
}
