/**
 * True when every field still holds the value the service last saved.
 *
 * The forms are flat - strings, booleans, files and lists of codes - so a
 * field-by-field comparison is enough. A file counts as unchanged only while
 * it is the very object the read-back produced; picking another one replaces
 * it, so the comparison sees the difference.
 */
export const isSameFormValues = <TForm extends object>(values: TForm, saved: TForm): boolean =>
  (Object.keys(values) as (keyof TForm)[]).every((field) => {
    const left = values[field];
    const right = saved[field];

    if (Array.isArray(left) && Array.isArray(right)) {
      return left.length === right.length && left.every((item, index) => item === right[index]);
    }

    return left === right;
  });