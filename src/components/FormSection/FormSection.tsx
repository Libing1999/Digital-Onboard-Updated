import type { ReactNode } from 'react';

import { cx } from '@/utils/classNames';

export interface FormSectionProps {
  title: string;
  /** `major` is the standalone section title, `minor` the smaller upload heading. */
  level?: 'major' | 'minor';
  /** Emphasised line under the title. */
  description?: string;
  /** Muted line under the title, e.g. the supported file types. */
  hint?: string;
  /** Heading element to render, so the page keeps a correct hierarchy. */
  headingLevel?: 2 | 3;
  children?: ReactNode;
  className?: string;
}

/** Titled block of related form fields. */
export function FormSection({
  title,
  level = 'major',
  description,
  hint,
  headingLevel = 2,
  children,
  className,
}: FormSectionProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  return (
    <section className={className}>
      <Heading
        className={cx(
          'font-semibold leading-snug text-ink',
          level === 'major' ? 'text-[0.9375rem]' : 'text-xs',
        )}
      >
        {title}
      </Heading>
      {description ? (
        <p className="mt-2 text-note font-semibold leading-snug text-ink">{description}</p>
      ) : null}
      {hint ? <p className="mt-1 text-note text-muted">{hint}</p> : null}
      {children ? <div className="mt-4 flex flex-col gap-5">{children}</div> : null}
    </section>
  );
}
