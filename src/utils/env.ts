/**
 * Typed access to `import.meta.env` with safe fallbacks, so no copy or URL is
 * hard-coded inside components.
 */

const read = (value: string | undefined, fallback: string): string => {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
};

/**
 * A host without its scheme or trailing slash. The UAEKYC SDK puts `https://`
 * in front itself, so a full URL would become `https://https//...`.
 */
const readHost = (value: string | undefined): string =>
  read(value, '')
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');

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

  /* --- Face verification (UAEKYC Web SDK) --- */
  /** The SDK's entry module, served from `public/uaekyc/`. */
  uaekycSdkUrl: read(import.meta.env.VITE_UAEKYC_SDK_URL, '/uaekyc/index.js'),
  /**
   * The UAEKYC host the SDK calls from the browser, always over HTTPS. Needed
   * for a real journey: left empty, the SDK calls this site's own host, where
   * its handshake fails.
   */
  uaekycApiDomain: readHost(import.meta.env.VITE_UAEKYC_API_DOMAIN),
  /**
   * Development only: Start skips the `/start` API and gives the SDK a dummy
   * token, and when the SDK stops (it cannot pass its handshake with a dummy
   * token) the portal opens the camera itself to show the capture screen. Off
   * unless `VITE_UAEKYC_DEMO_MODE="true"`; always off in a production build.
   */
  uaekycDemoMode:
    import.meta.env.DEV && read(import.meta.env.VITE_UAEKYC_DEMO_MODE, 'false') === 'true',
} as const;
