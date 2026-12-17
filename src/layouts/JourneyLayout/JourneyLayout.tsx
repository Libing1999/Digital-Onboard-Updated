import type { ReactNode } from 'react';

import { Container } from '@/components/Container/Container';

export interface JourneyLayoutProps {
  /** Progress rail: beside the content on laptop and up, above it below that. */
  rail: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Two-column shell shared by the steps of the onboarding journey. */
export function JourneyLayout({ rail, children, className }: JourneyLayoutProps) {
  return (
    <Container {...(className ? { className } : {})}>
      <div className="grid grid-cols-[12.75rem_minmax(0,1fr)] items-start max-lg:grid-cols-[minmax(0,1fr)] max-lg:gap-6">
        <div className="sticky top-6 pt-4 max-lg:static max-lg:pt-0">{rail}</div>
        {children}
      </div>
    </Container>
  );
}
