import type { ComponentPropsWithRef } from 'react';

import { cx } from '@/utils/classNames';

export type ButtonVariant = 'primary' | 'secondary' | 'outline';
export type ButtonSize = 'md' | 'lg';

const baseClasses = [
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-field border',
  'text-center font-medium leading-none no-underline',
  'transition-[background-color,border-color,box-shadow,transform] duration-150',
  'disabled:pointer-events-none',
].join(' ');

const sizeClasses: Record<ButtonSize, string> = {
  md: 'h-10 min-w-33 px-6 text-sm max-xs:h-11 max-xs:w-full',
  lg: 'h-12 min-w-40 px-8 text-[1.0625rem]',
};

const variantClasses: Record<ButtonVariant, string> = {
  // Disabled turns plain grey: a faded blue still read as clickable.
  primary:
    'border-transparent bg-primary text-on-primary shadow-btn hover:-translate-y-px hover:bg-primary-hover hover:shadow-btn-hover active:translate-y-0 active:bg-primary-active active:shadow-btn disabled:bg-switch-off disabled:shadow-none',
  secondary:
    'border-primary text-primary hover:bg-primary/8 active:bg-primary/15 disabled:opacity-60',
  // Back and other secondary actions.
  outline:
    'border-back/20 bg-back-surface text-back hover:border-back/35 hover:bg-back/8 active:bg-back/15 disabled:opacity-60',
};

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
  className,
  children,
  ...buttonProps
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        baseClasses,
        sizeClasses[size],
        variantClasses[variant],
        fullWidth && 'w-full',
        className,
      )}
      {...buttonProps}
    >
      {children}
    </button>
  );
}