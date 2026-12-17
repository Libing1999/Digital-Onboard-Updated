/** Reads a query parameter from the current URL, e.g. `?token=…`. */
export const getQueryParam = (name: string): string | null => {
  const value = new URLSearchParams(window.location.search).get(name)?.trim();
  return value && value.length > 0 ? value : null;
};
