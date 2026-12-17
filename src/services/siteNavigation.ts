import { appConfig } from '@/utils/env';

export interface SiteLink {
  id: string;
  label: string;
  href: string;
  /** Opens in a new tab and renders an external-link affordance. */
  isExternal?: boolean;
}

/** Links rendered in the page footer, left to right. */
export const getFooterLinks = (): readonly SiteLink[] => [
  {
    id: 'developers-guide',
    label: 'Developers Guide',
    href: appConfig.developersGuideUrl,
    isExternal: true,
  },
  { id: 'terms', label: 'Terms and Conditions', href: appConfig.termsUrl },
  { id: 'privacy', label: 'Privacy Policy', href: appConfig.privacyUrl },
];

export const getCopyrightNotice = (year: number = new Date().getFullYear()): string =>
  `Copyright ${String(year)} ${appConfig.companyName}. All Rights Reserved.`;
