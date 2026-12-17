import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { detectPreviewableType, type PreviewableType } from '@/utils/files';

export interface DocumentPreviewProps {
  /** The document to show; images are rendered, everything else is framed. */
  file: File;
  onClose: () => void;
  closeLabel?: string;
  /** Shown when the file is not a PNG, JPEG or PDF. */
  unsupportedLabel?: string;
}

/**
 * Shows an uploaded document over the page, so it can be checked without
 * leaving the step. The file never leaves the browser: it is displayed from a
 * temporary object URL, which is released as soon as the popup closes.
 */
export function DocumentPreview({ file, onClose, closeLabel = 'Close',
  unsupportedLabel = 'This file cannot be previewed.',
}: DocumentPreviewProps) {
  const [preview, setPreview] = useState<{ url: string; type: PreviewableType } | null>(null);
  const [isUnsupported, setIsUnsupported] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    setPreview(null);
    setIsUnsupported(false);

    // The content decides what is shown, never the name or the claimed type.
    // The blob is re-typed to the detected format so the browser cannot
    // interpret it as anything active (HTML, SVG) on this page's origin.
    void detectPreviewableType(file).then((type) => {
      if (cancelled) {
        return;
      }

      if (!type) {
        setIsUnsupported(true);
        return;
      }

      objectUrl = URL.createObjectURL(new Blob([file], { type }));
      setPreview({ url: objectUrl, type });
    });

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [file]);

  useEffect(() => {
    // Escape closes, as it does in every other dialog.
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    closeRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return createPortal(
    // Clicking the backdrop closes; clicking the card itself does not.
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        aria-label={file.name}
        aria-modal="true"
        className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-card bg-surface shadow-card"
        onClick={(event) => {
          event.stopPropagation();
        }}
        role="dialog"
      >
        <div className="flex items-center gap-3 border-b border-line px-5 py-3">
          <p className="min-w-0 flex-1 truncate text-form font-medium text-ink">{file.name}</p>
          <button
            className="shrink-0 cursor-pointer border-0 bg-transparent p-0 text-muted transition-colors duration-150 hover:text-ink [&>svg]:size-4.5"
            onClick={onClose}
            ref={closeRef}
            type="button"
          >
            <X aria-hidden="true" />
            <span className="sr-only">{closeLabel}</span>
          </button>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center bg-surface-subtle p-4">
          {preview && preview.type !== 'application/pdf' ? (
            <img
              alt={file.name}
              className="max-h-[70vh] w-full object-contain"
              src={preview.url}
            />
          ) : null}

          {preview?.type === 'application/pdf' ? (
            <iframe className="h-[70vh] w-full border-0" src={preview.url} title={file.name} />
          ) : null}

          {isUnsupported ? <p className="text-form text-muted">{unsupportedLabel}</p> : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}