/**
 * Typed access to `import.meta.env` with safe fallbacks, so no copy or URL is
 * hard-coded inside components.
 */

const read = (value: string | undefined, fallback: string): string => {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
};

export const appConfig = {
  /**
   * True with `yarn dev`, false in a production build. Vite replaces this with
   * a literal at build time, so anything guarded by it is dropped from the
   * production bundle rather than merely skipped at runtime.
   */
  isDevelopment: import.meta.env.DEV,

  companyName: read(import.meta.env.VITE_COMPANY_NAME, 'Network International'),
  developersGuideUrl: read(import.meta.env.VITE_DEVELOPERS_GUIDE_URL, 'https://docs.network.ae/'),
  termsUrl: read(import.meta.env.VITE_TERMS_URL, '/terms-and-conditions'),
  privacyUrl: read(import.meta.env.VITE_PRIVACY_URL, '/privacy-policy'),
  onboardingStartUrl: read(import.meta.env.VITE_ONBOARDING_START_URL, '/onboarding/start'),

  /* --- API --- */
  apiBaseUrl: read(import.meta.env.VITE_API_BASE_URL, 'http://localhost:8080/onboarding/v1'),
  /** Sent on every request as `Channel-Id`. */
  channelId: read(import.meta.env.VITE_API_CHANNEL_ID, 'WEB'),
  /** Sent on every request as `Country-Of-Origin`. */
  countryOfOrigin: read(import.meta.env.VITE_API_COUNTRY_OF_ORIGIN, 'AE'),
  /** Sent on every request as `Transaction-Time-Zone`. */
  transactionTimeZone: read(import.meta.env.VITE_API_TIME_ZONE, 'GST'),
  /** The IANA name for the zone above, used to stamp `Transaction-Date-Time`. */
  transactionTimeZoneIana: read(import.meta.env.VITE_API_TIME_ZONE_IANA, 'Asia/Dubai'),
} as const;
