import { cx } from '@/utils/classNames';

export interface InstructionStepProps {
  /** Illustration URL. Decorative - the caption carries the meaning. */
  image: string;
  caption: string;
  className?: string;
}

/** Illustration above a short caption, used in rows of "what you need to do". */
export function InstructionStep({ image, caption, className }: InstructionStepProps) {
  return (
    <li className={cx('flex w-28 flex-col items-start max-xs:w-24', className)}>
      <img className="h-auto w-22 max-xs:w-18" src={image} alt="" width={128} height={124} />
      <p className="mt-3 text-xs leading-snug text-ink">{caption}</p>
    </li>
  );
}
