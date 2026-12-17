import type { FinancialDetailsErrors, FinancialDetailsForm } from '@/types';

/** What every employment-status section needs from the form hook. */
export interface SectionProps {
  values: FinancialDetailsForm;
  errors: FinancialDetailsErrors;
  setField: <TField extends keyof FinancialDetailsForm>(
    field: TField,
    value: FinancialDetailsForm[TField],
  ) => void;
  markTouched: (field: keyof FinancialDetailsForm) => void;
}
