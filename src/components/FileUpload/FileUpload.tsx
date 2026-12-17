import { Eye, FileUp } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';

import { DocumentPreview } from '@/components/DocumentPreview/DocumentPreview';
import { cx } from '@/utils/classNames';

export interface FileUploadProps {
  id: string;
  /**
   * The chosen file, or null while the zone is empty. Leave it out and the
   * component keeps track itself, for screens that only display the control.
   */
  value?: File | null;
  onChange?: (file: File | null) => void;
  /** Comma-separated list passed to the picker. */
  accept?: string;
  /** Call to action shown while nothing is chosen. */
  buttonLabel?: string;
  /** Accessible name of the eye button that opens the document. */
  previewLabel?: string;
  invalid?: boolean;
  /** Shows the chosen file greyed out, with no way to change it. */
  locked?: boolean;
  onBlur?: () => void;
  'aria-describedby'?: string;
  className?: string;
}

/** The empty "Click to upload" zone. */
const zoneClasses = [
  'flex h-10 w-full items-center gap-3 rounded-field border px-4',
  'text-form transition-[border-color,background-color] duration-150',
  '[&>svg]:size-4.5 [&>svg]:shrink-0',
].join(' ');

/** The card shown once a file is chosen: eye button, name, then size beneath. */
const cardClasses = [
  'flex w-full items-center gap-3 rounded-field border px-3 py-2.5',
  'transition-[border-color,background-color] duration-150',
].join(' ');

/** The blue square on the left, which opens the document. */
const previewButtonClasses = [
  'flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[0.25rem]',
  'border-0 bg-upload/45 transition-colors duration-150 hover:bg-upload/70',
  '[&>svg]:size-4.5',
].join(' ');

/** `2411724` -> `2.3 MB`. */
const formatSize = (bytes: number): string => {
  const kilobytes = bytes / 1024;
  return kilobytes < 1024
    ? `${kilobytes.toFixed(0)} KB`
    : `${(kilobytes / 1024).toFixed(1)} MB`;
};

/** Click-to-upload zone; shows the chosen file, with an eye button to view it. */
export function FileUpload({
  id,
  value,
  onChange,
  accept,
  buttonLabel = 'Click to upload',
  previewLabel = 'View file',
  invalid = false,
  locked = false,
  onBlur,
  className,
  ...ariaProps
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [ownFile, setOwnFile] = useState<File | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const isControlled = value !== undefined;
  const file = isControlled ? value : ownFile;

  const emit = (next: File | null) => {
    if (!isControlled) {
      setOwnFile(next);
    }
    onChange?.(next);
    onBlur?.();
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    emit(event.target.files?.[0] ?? null);
  };

  /** The eye square, on both the locked and the editable card. */
  const previewButton = file ? (
    <button
      className={cx(previewButtonClasses, locked ? 'text-muted' : 'text-primary')}
      onClick={(event) => {
        // Keep the label from opening the picker on its way through.
        event.preventDefault();
        setIsPreviewOpen(true);
      }}
      type="button"
    >
      <Eye aria-hidden="true" />
      <span className="sr-only">{`${previewLabel}: ${file.name}`}</span>
    </button>
  ) : null;

  return (
    <div className={cx('w-full', className)}>
      <input
        accept={accept}
        className="peer sr-only"
        disabled={locked}
        id={id}
        onBlur={onBlur}
        onChange={handleChange}
        ref={inputRef}
        type="file"
        {...(invalid ? { 'aria-invalid': true } : {})}
        {...ariaProps}
      />

      {file && locked ? (
        <div className={cx(cardClasses, 'border-field bg-chip text-muted')} aria-disabled="true">
          {previewButton}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-form">{file.name}</span>
            <span className="block text-note">{formatSize(file.size)}</span>
          </span>
        </div>
      ) : null}

      {file && !locked ? (
        // A label, so clicking the card opens the picker and swaps the file.
        <label
          className={cx(
            cardClasses,
            'cursor-pointer bg-surface-subtle hover:border-primary',
            invalid ? 'border-danger' : 'border-upload',
          )}
          htmlFor={id}
        >
          {previewButton}
          <span className="min-w-0 flex-1">
            <span className={cx('block truncate text-form', invalid ? 'text-danger' : 'text-ink')}>
              {file.name}
            </span>
            <span className="block text-note text-muted">{formatSize(file.size)}</span>
          </span>
        </label>
      ) : null}

      {!file ? (
        <label
          className={cx(
            zoneClasses,
            'cursor-pointer bg-surface hover:border-primary hover:bg-surface-subtle',
            'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
            invalid ? 'border-danger text-danger' : 'border-upload text-primary',
          )}
          htmlFor={id}
        >
          <FileUp aria-hidden="true" />
          <span>{buttonLabel}</span>
        </label>
      ) : null}

      {file && isPreviewOpen ? (
        <DocumentPreview
          file={file}
          onClose={() => {
            setIsPreviewOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}