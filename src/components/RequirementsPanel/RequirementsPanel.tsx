import { Card } from '@/components/Card/Card';
import { RequirementList } from '@/components/RequirementList/RequirementList';
import type { ApplicantRequirementGroup } from '@/types';
import { cx } from '@/utils/classNames';

export interface RequirementsPanelProps {
  groups: readonly ApplicantRequirementGroup[];
  className?: string;
}

/**
 * Tinted panel holding the applicant columns, split by a vertical rule on
 * tablet and up and stacked with a horizontal rule on mobile.
 */
export function RequirementsPanel({ groups, className }: RequirementsPanelProps) {
  return (
    <Card
      variant="muted"
      className={cx('grid grid-cols-2 max-md:grid-cols-[minmax(0,1fr)]', className)}
    >
      {groups.map((group, index) => (
        <RequirementList
          className={
            index === 0
              ? 'pe-15 max-lg:pe-8 max-md:pe-0'
              : 'border-s border-divider ps-15 max-lg:ps-8 max-md:mt-6 max-md:border-s-0 max-md:border-t max-md:pt-6 max-md:ps-0'
          }
          group={group}
          key={group.id}
        />
      ))}
    </Card>
  );
}
