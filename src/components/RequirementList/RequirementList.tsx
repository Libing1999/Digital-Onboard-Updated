import type { ApplicantRequirementGroup } from '@/types';
import { cx } from '@/utils/classNames';

export interface RequirementListProps {
  group: ApplicantRequirementGroup;
  /** Heading level, so the page keeps a correct heading hierarchy. */
  headingLevel?: 2 | 3;
  className?: string;
}

/** One applicant type with the documents that applicant has to prepare. */
export function RequirementList({ group, headingLevel = 2, className }: RequirementListProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const headingId = `${group.id}-requirements-heading`;

  return (
    <section className={className} aria-labelledby={headingId}>
      <Heading
        className="mb-6 text-[1.0625rem] font-medium leading-tight text-ink max-md:mb-4 max-md:text-sm"
        id={headingId}
      >
        {group.title}
      </Heading>
      <ul className="list-outside list-disc space-y-1 ps-[1.05rem] marker:text-[0.85em]">
        {group.requirements.map((requirement) => (
          <li className={cx('text-form leading-snug text-body')} key={requirement.id}>
            {requirement.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
