import { useCallback } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { Container } from '@/components/Container/Container';
import { RequirementsPanel } from '@/components/RequirementsPanel/RequirementsPanel';
import { getOnboardingIntroContent } from '@/services/onboardingContent';
import { appConfig } from '@/utils/env';

const content = getOnboardingIntroContent();

export interface LandingProps {
  /** Overrides the default navigation to the onboarding journey. */
  onGetStarted?: () => void;
}

/**
 * Step 1. The product being applied for arrives in the entry URL and is taken
 * out of it at start-up, so this screen's address is just `/get-started`.
 */
export function Landing({ onGetStarted }: LandingProps) {
  const handleGetStarted = useCallback(() => {
    if (onGetStarted) {
      onGetStarted();
      return;
    }
    window.location.assign(appConfig.onboardingStartUrl);
  }, [onGetStarted]);

  return (
    <Container>
      <Card as="section">
        <div className="text-center">
          <h1 className="text-[2rem] font-medium leading-tight text-ink max-lg:text-[1.75rem] max-md:text-2xl max-xs:text-[1.375rem]">
            {content.titleLines.map((line) => (
              /* Keeps the two-line title of the reference design, still wraps when narrow. */
              <span className="block" key={line}>
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-3 text-form text-muted">{content.subtitle}</p>
        </div>

        <RequirementsPanel className="mt-8 max-md:mt-6" groups={content.applicantGroups} />

        <div className="mt-9 flex justify-center max-md:mt-8 max-xs:mt-6">
          <Button onClick={handleGetStarted}>{content.ctaLabel}</Button>
        </div>
      </Card>
    </Container>
  );
}
