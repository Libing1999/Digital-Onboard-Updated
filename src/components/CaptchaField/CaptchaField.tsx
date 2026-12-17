import { RefreshCw } from 'lucide-react';

import { FormField } from '@/components/FormField/FormField';
import { TextInput } from '@/components/TextInput/TextInput';
import type { UseCaptchaResult } from '@/hooks/useCaptcha';
import { PERSONAL_INFORMATION_MAX_LENGTHS } from '@/services/fieldLengths';
import { personalDetailsContent } from '@/services/personalDetailsContent';

const { captcha: copy } = personalDetailsContent;

export interface CaptchaFieldProps {
  /** The puzzle from `useCaptcha`: its image, loading state, error and refresh. */
  captcha: UseCaptchaResult;
  /** What has been typed, as the form holds it. */
  value: string;
  /** The form's own message for the answer, e.g. when it is left empty. */
  error?: string | undefined;
  /** Blocks a new puzzle while the form is being sent. */
  isSubmitting?: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

/**
 * The security check on the personal information screens: the image, a button
 * for a new one, and the box the answer is typed into. The service checks the
 * answer against the id the image came with.
 */
export function CaptchaField({
  captcha,
  value,
  error,
  isSubmitting = false,
  onChange,
  onBlur,
}: CaptchaFieldProps) {
  const { image, isLoading, error: captchaError, refresh } = captcha;

  return (
    <FormField error={error ?? captchaError ?? undefined} label={copy.label}>
      {(control) => (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 max-xs:flex-wrap">
            <span className="flex h-[70px] w-[220px] items-center justify-center overflow-hidden rounded-field border border-line bg-surface-subtle max-xs:w-full">
              {image ? (
                <img
                  alt={copy.imageLabel}
                  className="h-full w-full object-contain"
                  draggable={false}
                  src={image}
                />
              ) : (
                <span className="px-3 text-center text-note text-muted">
                  {isLoading ? copy.loading : copy.failure}
                </span>
              )}
            </span>

            <button
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-field border border-line bg-surface text-accent transition-colors duration-150 hover:border-accent hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-60 [&>svg]:size-4"
              disabled={isLoading || isSubmitting}
              onClick={refresh}
              type="button"
            >
              <RefreshCw aria-hidden="true" />
              <span className="sr-only">{copy.refreshLabel}</span>
            </button>
          </div>

          <TextInput
            autoCapitalize="characters"
            autoComplete="off"
            className="max-w-56"
            maxLength={PERSONAL_INFORMATION_MAX_LENGTHS.captchaAnswer}
            onBlur={onBlur}
            onChange={(event) => {
              onChange(event.target.value);
            }}
            placeholder={copy.placeholder}
            value={value}
            {...control}
          />
        </div>
      )}
    </FormField>
  );
}