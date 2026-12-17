/**
 * Date helpers shared by every step that asks for a date of birth, so the age
 * rule is defined once rather than per screen.
 */

/** Anyone named on the application - applicant or sponsor - must be this old. */
export const MINIMUM_AGE_YEARS = 18;

/** Midnight today, so "past" and "future" ignore the time of day. */
export const startOfToday = (): Date => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

/** `yyyy-mm-dd` for a date input's `min`/`max`. */
export const toDateInputValue = (date: Date): string => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${String(date.getFullYear())}-${month}-${day}`;
};

/**
 * Midnight on the birthday of someone turning 18 today: the latest date of
 * birth that still counts as an adult.
 */
export const latestDateOfBirth = (): Date => {
  const latest = startOfToday();
  latest.setFullYear(latest.getFullYear() - MINIMUM_AGE_YEARS);
  return latest;
};

/** Latest date of birth a picker offers: the 18th-birthday cut-off. */
export const maxDateOfBirth = (): string => toDateInputValue(latestDateOfBirth());

/**
 * A service date (`yyyy-mm-dd`, with or without a time after it) as the
 * screens show it, `dd/mm/yyyy`. Anything else is passed through unchanged.
 */
export const formatDisplayDate = (value: string | undefined): string | undefined => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? '');
  return match ? `${match[3] ?? ''}/${match[2] ?? ''}/${match[1] ?? ''}` : value;
};

/** Parses a `yyyy-mm-dd` field value; null when it is not a usable date. */
export const parseDateValue = (value: string): Date | null => {
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};