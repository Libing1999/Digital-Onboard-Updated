type ClassValue = string | false | null | undefined;

/** Joins truthy class names into a single string. */
export const cx = (...values: ClassValue[]): string => values.filter(Boolean).join(' ');
