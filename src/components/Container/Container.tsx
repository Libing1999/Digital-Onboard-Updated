import type { ReactNode } from 'react';

import { cx } from '@/utils/classNames';

type ContainerElement = 'div' | 'header' | 'footer' | 'main' | 'section';

export interface ContainerProps {
  children: ReactNode;
  /** Semantic element to render. Defaults to `div`. */
  as?: ContainerElement;
  className?: string;
}

/** Centres content to the shared page width and applies the responsive gutters. */
export function Container({ children, as: Element = 'div', className }: ContainerProps) {
  return (
    <Element className={cx('mx-auto w-full max-w-page px-6 max-md:px-5 max-xs:px-4', className)}>
      {children}
    </Element>
  );
}
