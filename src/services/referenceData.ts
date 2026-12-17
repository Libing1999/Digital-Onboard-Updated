import type { SelectOption } from '@/components/SelectInput/SelectInput';

/**
 * Reference data the backend does not serve yet. Salutations and countries
 * come from the lookup APIs - see `store/lookupStore`.
 */

export const genderOptions: readonly SelectOption[] = [
  { value: 'M', label: 'Male' },
  { value: 'F', label: 'Female' },
  { value: 'O', label: 'Others' },
];

/**
 * The option a read-back value names, matched on either its value or its
 * label, ignoring case - the service may send `Canada` or `CAN`. '' when no
 * option matches, so the dropdown shows its placeholder.
 */
export const findOptionValue = (
  options: readonly SelectOption[],
  text: string | undefined,
): string => {
  const wanted = text?.trim().toLowerCase();

  if (!wanted) {
    return '';
  }

  return (
    options.find(
      (option) =>
        option.value.toLowerCase() === wanted || option.label.toLowerCase() === wanted,
    )?.value ?? ''
  );
};

/** The seven emirates, for the Card Details address. Sent as the full name. */
export const emirateOptions: readonly SelectOption[] = [
  { value: 'Abu Dhabi', label: 'Abu Dhabi' },
  { value: 'Dubai', label: 'Dubai' },
  { value: 'Sharjah', label: 'Sharjah' },
  { value: 'Ajman', label: 'Ajman' },
  { value: 'Umm Al Quwain', label: 'Umm Al Quwain' },
  { value: 'Ras Al Khaimah', label: 'Ras Al Khaimah' },
  { value: 'Fujairah', label: 'Fujairah' },
];