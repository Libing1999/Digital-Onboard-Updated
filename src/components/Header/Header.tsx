import { Container } from '@/components/Container/Container';
import { Logo } from '@/components/Logo/Logo';
import { appConfig } from '@/utils/env';

/**
 * Page header. The reference design carries the brand mark only - there is no
 * navigation, so nothing collapses into a menu on small screens.
 */
export function Header() {
  return (
    <header className="py-6 max-md:py-5">
      <Container className="flex items-center">
        <a
          className="inline-flex rounded-field no-underline transition-opacity duration-150 hover:opacity-80"
          href="/"
          aria-label={`${appConfig.companyName} home`}
        >
          <Logo label={appConfig.companyName} />
        </a>
      </Container>
    </header>
  );
}
