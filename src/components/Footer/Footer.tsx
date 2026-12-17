import { ExternalLink } from 'lucide-react';

import { Container } from '@/components/Container/Container';
import { getCopyrightNotice, getFooterLinks } from '@/services/siteNavigation';

const footerLinks = getFooterLinks();

export function Footer() {
  return (
    <footer className="py-6 text-xs text-muted">
      <Container className="flex items-center justify-between gap-4 max-md:flex-col max-md:gap-3 max-md:text-center">
        <p>{getCopyrightNotice()}</p>

        <nav aria-label="Legal and developer resources">
          <ul className="flex list-none items-center gap-6 max-md:flex-wrap max-md:justify-center max-md:gap-x-5 max-md:gap-y-3">
            {footerLinks.map(({ id, label, href, isExternal }) => (
              <li key={id}>
                <a
                  className="inline-flex items-center gap-1.5 text-inherit no-underline transition-colors duration-150 hover:text-primary hover:underline hover:underline-offset-2"
                  href={href}
                  {...(isExternal ? { target: '_blank', rel: 'noreferrer' } : {})}
                >
                  {label}
                  {isExternal ? (
                    <>
                      <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
