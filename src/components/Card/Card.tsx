import type { ReactNode } from 'react';

import { cx } from '@/utils/classNames';

export type CardVariant = 'surface' | 'muted' | 'subtle';
/** `none` hands padding over to the caller's own classes. */
export type CardPadding = 'page' | 'step' | 'panel' | 'none';

const variantClasses: Record<CardVariant, string> = {
  surface: 'rounded-card bg-surface shadow-card max-xs:rounded-panel',
  muted: 'rounded-panel bg-surface-muted',
  subtle: 'rounded-panel bg-surface-subtle',
};

const paddingClasses: Record<CardPadding, string> = {
  page: 'p-10 max-md:px-6 max-md:py-8 max-xs:px-4 max-xs:py-6',
  step: 'p-8 max-lg:p-6 max-xs:px-4 max-xs:py-5',
  panel: 'p-6 max-md:px-5 max-xs:px-4 max-xs:py-5',
  none: '',
};

const defaultPadding: Record<CardVariant, CardPadding> = {
  surface: 'page',
  muted: 'panel',
  subtle: 'step',
};

export interface CardProps {
  children: ReactNode;
  /**
   * `surface` is the white elevated sheet, `muted` the tinted inner panel and
   * `subtle` the lighter inner panel used on the identity step.
   */
  variant?: CardVariant;
  /** Overrides the padding that comes with the variant. */
  padding?: CardPadding;
  as?: 'div' | 'section' | 'article';
  className?: string;
}

/** Rounded content sheet used for both the main page card and the inner panels. */
export function Card({
  children,
  variant = 'surface',
  padding,
  as: Element = 'div',
  className,
}: CardProps) {
  return (
    <Element
      className={cx(
        variantClasses[variant],
        paddingClasses[padding ?? defaultPadding[variant]],
        className,
      )}
    >
      {children}
    </Element>
  );
}
