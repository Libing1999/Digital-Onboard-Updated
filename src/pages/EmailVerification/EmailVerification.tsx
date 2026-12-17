import { Mail } from 'lucide-react';

import { Card } from '@/components/Card/Card';
import { Container } from '@/components/Container/Container';
import {
  buildVerificationMessage,
  emailVerificationContent,
} from '@/services/emailVerificationContent';

export interface EmailVerificationProps {
  /** Masked address the verification link was sent to. */
  maskedEmail?: string;
}

/** Confirmation shown after the personal details step (presentation only). */
export function EmailVerification({
  maskedEmail = emailVerificationContent.maskedEmail,
}: EmailVerificationProps) {
  return (
    <Container className="image-canvas flex flex-1 items-center justify-center py-10">
      <div className="flex w-full flex-col items-center">
        <Card
          as="section"
          padding="none"
          className="flex w-full max-w-104 flex-col items-center rounded-panel px-8 pb-16 pt-12 text-center max-md:px-6 max-md:pb-12 max-md:pt-10"
        >
          <span className="flex text-accent [&>svg]:size-8" aria-hidden="true">
            <Mail strokeWidth={1.75} />
          </span>
          <h1 className="mt-8 text-[1.625rem] font-semibold leading-tight text-ink max-md:mt-6 max-md:text-[1.375rem]">
            {emailVerificationContent.title}
          </h1>
          <p className="mt-3 max-w-88 text-note leading-relaxed text-muted">
            {buildVerificationMessage(maskedEmail)}
          </p>
        </Card>
      </div>
    </Container>
  );
}
