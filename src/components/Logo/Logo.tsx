import logoUrl from '@/assets/images/network-logo.svg';
import { cx } from '@/utils/classNames';

export interface LogoProps {
  /** Accessible name for the brand mark. */
  label?: string;
  className?: string;
}

/**
 * Network wordmark, from the brand SVG supplied with the Figma design.
 *
 * Figma gives the mark a 140x38 box. The artwork itself is 140x25, so it is
 * fitted inside that box rather than stretched to it, and sits at the left
 * edge the way the design has it.
 */
export function Logo({ label = 'Network International', className }: LogoProps) {
  return (
    <img
      alt={label}
      className={cx('block h-[38px] w-[140px] select-none object-contain object-left', className)}
      draggable={false}
      height={38}
      src={logoUrl}
      width={140}
    />
  );
}