import { Calendar } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';

import { cx } from '@/utils/classNames';
import { fieldControl, fieldShell, fieldSurface } from '@/utils/styles';

export interface DateInputProps
  extends Omit<
    ComponentPropsWithoutRef<'input'>,
    'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max'
  > {
  /** ISO `yyyy-mm-dd`, or '' when empty. */
  value: string;
  /**
   * Receives ISO `yyyy-mm-dd` once a whole, real date has been entered, '' when
   * the field is cleared, and the text as typed while it is still incomplete -
   * which no ISO parser accepts, so validation treats it as not yet a date.
   */
  onChange: (value: string) => void;
  /** Earliest date the calendar offers, ISO `yyyy-mm-dd`. */
  min?: string | undefined;
  /** Latest date the calendar offers, ISO `yyyy-mm-dd`. */
  max?: string | undefined;
  /** Label for the button that opens the calendar. */
  pickerLabel?: string;
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DISPLAY_DATE = /^(\d{2})\/(\d{2})\/(\d{4})$/;

/** `yyyy-mm-dd` as `dd/mm/yyyy`; anything else is shown as it is. */
const toDisplay = (value: string): string => {
  const match = ISO_DATE.exec(value);
  return match ? `${match[3] ?? ''}/${match[2] ?? ''}/${match[1] ?? ''}` : value;
};

/** `dd/mm/yyyy` as `yyyy-mm-dd`, or null unless it is a real calendar date. */
const toIso = (text: string): string | null => {
  const match = DISPLAY_DATE.exec(text);
  if (!match) {
    return null;
  }

  const [, day = '', month = '', year = ''] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const isReal =
    date.getFullYear() === Number(year) &&
    date.getMonth() === Number(month) - 1 &&
    date.getDate() === Number(day);

  return isReal ? `${year}-${month}-${day}` : null;
};

/**
 * Keeps the digits and puts the slashes in as they are typed. A slash only
 * appears once the next digit does, so Backspace never gets stuck on one.
 */
const maskDigits = (raw: string): string => {
  const digits = raw.replace(/\D/g, '').slice(0, 8);

  if (digits.length <= 2) {
    return digits;
  }
  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

/**
 * Date field shown and typed as DD/MM/YYYY, whatever the browser's locale. The
 * calendar icon opens the browser's own picker, restricted with `min`/`max`.
 * The value going in and out stays ISO `yyyy-mm-dd`, as the API expects.
 */
export function DateInput({
  value,
  onChange,
  min,
  max,
  pickerLabel = 'Open calendar',
  placeholder = 'DD/MM/YYYY',
  className,
  ...inputProps
}: DateInputProps) {
  const pickerRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(() => toDisplay(value));
  /** The last value handed to `onChange`, to tell our own updates from outside ones. */
  const emitted = useRef(value);

  // A value set from outside - the read-back, or a reset - replaces the text.
  useEffect(() => {
    if (value !== emitted.current) {
      emitted.current = value;
      setText(toDisplay(value));
    }
  }, [value]);

  const emit = (next: string) => {
    emitted.current = next;
    onChange(next);
  };

  const handleType = (raw: string) => {
    const masked = maskDigits(raw);
    setText(masked);
    emit(masked === '' ? '' : (toIso(masked) ?? masked));
  };

  const openPicker = () => {
    const picker = pickerRef.current;
    if (!picker) {
      return;
    }

    try {
      picker.showPicker();
    } catch {
      /* not supported here: typing the date still works */
    }
  };

  const isoValue = ISO_DATE.test(value) ? value : '';

  return (
    <span className={cx(fieldShell, fieldSurface, 'relative', className)}>
      <input
        autoComplete="off"
        className={cx(fieldControl, 'pe-1')}
        inputMode="numeric"
        maxLength={10}
        onChange={(event) => {
          handleType(event.target.value);
        }}
        placeholder={placeholder}
        type="text"
        value={text}
        {...inputProps}
      />
      {/* The browser's calendar, opened from the icon. Kept invisible rather
          than hidden, because a hidden input cannot open its picker. */}
      <input
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        max={max}
        min={min}
        onChange={(event) => {
          setText(toDisplay(event.target.value));
          emit(event.target.value);
        }}
        ref={pickerRef}
        tabIndex={-1}
        type="date"
        value={isoValue}
      />
      <button
        className="relative flex shrink-0 cursor-pointer items-center border-0 bg-transparent pe-3 text-placeholder transition-colors duration-150 hover:text-primary [&>svg]:size-4"
        onClick={openPicker}
        tabIndex={-1}
        type="button"
      >
        <Calendar aria-hidden="true" />
        <span className="sr-only">{pickerLabel}</span>
      </button>
    </span>
  );
}