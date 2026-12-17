import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

import type { SelectOption } from '@/components/SelectInput/SelectInput';
import { cx } from '@/utils/classNames';
import { fieldShell, fieldSurface } from '@/utils/styles';

export interface MultiSelectProps {
  id: string;
  /** Accessible name for the trigger button. */
  label: string;
  options: readonly SelectOption[];
  value: readonly string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  className?: string;
}

/**
 * Looks like the single select when closed - as in the reference - and opens a
 * panel of checkboxes so several countries can be chosen.
 */
export function MultiSelect({
  id,
  label,
  options,
  value,
  onChange,
  placeholder,
  className,
  ...ariaProps
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const toggleOption = (optionValue: string) => {
    onChange(
      value.includes(optionValue)
        ? value.filter((item) => item !== optionValue)
        : [...value, optionValue],
    );
  };

  const selectedLabels = options
    .filter((option) => value.includes(option.value))
    .map((option) => option.label)
    .join(', ');

  return (
    <div className={cx('relative', className)} ref={containerRef}>
      <button
        aria-controls={panelId}
        aria-expanded={isOpen}
        aria-label={label}
        className={cx(fieldShell, fieldSurface, 'cursor-pointer p-0 text-start')}
        id={id}
        onClick={() => {
          setIsOpen((open) => !open);
        }}
        type="button"
        {...ariaProps}
      >
        <span
          className={cx(
            'min-w-0 flex-1 truncate px-3 text-form',
            selectedLabels.length > 0 ? 'text-ink' : 'text-placeholder',
          )}
        >
          {selectedLabels.length > 0 ? selectedLabels : placeholder}
        </span>
        <span className="flex items-center pe-3 text-placeholder [&>svg]:size-4.5" aria-hidden="true">
          <ChevronDown />
        </span>
      </button>

      {isOpen ? (
        <div
          className="absolute inset-x-0 top-[calc(100%+0.25rem)] z-5 max-h-48 overflow-y-auto rounded-field border border-field bg-surface p-2 shadow-card"
          id={panelId}
          role="group"
          aria-label={label}
        >
          {options.map((option) => (
            <label
              className="flex cursor-pointer items-center gap-2 rounded-field p-2 text-form text-body hover:bg-surface-subtle"
              key={option.value}
            >
              <input
                checked={value.includes(option.value)}
                className="accent-primary"
                onChange={() => {
                  toggleOption(option.value);
                }}
                type="checkbox"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
}
