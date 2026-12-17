/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_COMPANY_NAME?: string;
  readonly VITE_DEVELOPERS_GUIDE_URL?: string;
  readonly VITE_TERMS_URL?: string;
  readonly VITE_PRIVACY_URL?: string;
  readonly VITE_ONBOARDING_START_URL?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_CHANNEL_ID?: string;
  readonly VITE_API_COUNTRY_OF_ORIGIN?: string;
  readonly VITE_API_TIME_ZONE?: string;
  readonly VITE_API_TIME_ZONE_IANA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
