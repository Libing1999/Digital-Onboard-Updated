import { Info } from 'lucide-react';

import { FileUpload } from '@/components/FileUpload/FileUpload';
import { FormField } from '@/components/FormField/FormField';
import { FormSection } from '@/components/FormSection/FormSection';
import { TextInput } from '@/components/TextInput/TextInput';
import { financialDetailsContent } from '@/services/financialDetailsContent';
import { isMaskedValue } from '@/utils/validation';

import type { SectionProps } from './sectionProps';

const { companyName, payroll, monthlyIncome, proofOfSalary } = financialDetailsContent.salaried;

/** Fields shown when the applicant selects "Salaried". */
export function SalariedSection({ values, errors, setField, markTouched }: SectionProps) {
  return (
    <>
      <FormField error={errors.companyName} label={companyName.label}>
        {(control) => (
          <TextInput
            onBlur={() => {
              markTouched('companyName');
            }}
            onChange={(event) => {
              setField('companyName', event.target.value);
            }}
            placeholder={companyName.placeholder}
            value={values.companyName}
            {...control}
          />
        )}
      </FormField>

      <FormSection description={payroll.description} title={payroll.title}>
        <FormField
          error={errors.iban}
          hiddenLabel
          hint={payroll.iban.hint}
          label={payroll.iban.label}
        >
          {(control) => (
            <TextInput
              onBlur={() => {
                markTouched('iban');
              }}
              onChange={(event) => {
                setField('iban', event.target.value);
              }}
              // A masked IBAN from the read-back is offered for replacing, so
              // typing overwrites it instead of editing the asterisks.
              onFocus={(event) => {
                if (isMaskedValue(values.iban)) {
                  event.target.select();
                }
              }}
              placeholder={payroll.iban.placeholder}
              value={values.iban}
              {...control}
            />
          )}
        </FormField>
      </FormSection>

      <FormField
        error={errors.monthlyIncome}
        hint={monthlyIncome.hint}
        label={monthlyIncome.label}
      >
        {(control) => (
          <TextInput
            inputMode="numeric"
            onBlur={() => {
              markTouched('monthlyIncome');
            }}
            onChange={(event) => {
              setField('monthlyIncome', event.target.value);
            }}
            placeholder={monthlyIncome.placeholder}
            value={values.monthlyIncome}
            {...control}
          />
        )}
      </FormField>

      <FormSection hint={proofOfSalary.hint} level="minor" title={proofOfSalary.title}>
        <FormField
          error={errors.proofOfSalary}
          label={proofOfSalary.field.label}
          labelAdornment={<Info />}
        >
          {(control) => (
            <FileUpload
              accept={proofOfSalary.accept}
              onBlur={() => {
                markTouched('proofOfSalary');
              }}
              onChange={(file) => {
                setField('proofOfSalary', file);
              }}
              value={values.proofOfSalary}
              {...control}
            />
          )}
        </FormField>
      </FormSection>
    </>
  );
}