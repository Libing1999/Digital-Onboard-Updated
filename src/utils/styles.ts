/**
 * Class strings shared by the form controls, so the border, height, hover and
 * focus treatment are written once instead of on every input.
 */

export const fieldShell = [
  // No background here: a screen may swap it via `lockedField`, and `cx` is a
  // plain join, so a colour on the base would just collide with the override.
  'flex h-10 w-full items-center rounded-field border border-field',
  'transition-[border-color,box-shadow] duration-150',
  'hover:border-field-hover',
  'focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/15',
  'has-[[aria-invalid=true]]:border-danger',
].join(' ');

export const fieldControl =
  'h-full w-full min-w-0 border-0 bg-transparent px-3 text-form text-ink outline-none placeholder:text-placeholder';

/**
 * Applied by a screen that locks an individual field once it holds saved data.
 * Deliberately opt-in, so a disabled control elsewhere keeps its own look.
 */
// `&` doubles the selector's specificity, so the grey wins over the default
// `bg-surface` no matter which utility Tailwind emits first.
export const lockedField =
  '[&&]:bg-chip [&&]:border-field [&_input]:cursor-not-allowed [&_input]:text-muted';

/** Default field background, paired with `fieldShell`. */
export const fieldSurface = 'bg-surface';

export const fieldIcon = 'flex items-center pe-3 text-placeholder [&>svg]:size-4';
