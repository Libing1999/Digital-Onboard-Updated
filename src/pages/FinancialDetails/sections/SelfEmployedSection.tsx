import { Info } from 'lucide-react';

import { FileUpload } from '@/components/FileUpload/FileUpload';
import { FormField } from '@/components/FormField/FormField';
import { FormSection } from '@/components/FormSection/FormSection';
import { TextInput } from '@/components/TextInput/TextInput';
import { financialDetailsContent } from '@/services/financialDetailsContent';

import type { SectionProps } from './sectionProps';

const { tradeLicense, licenseNumber, legalBusinessName, bankStatement } =
  financialDetailsContent.selfEmployed;

/** Fields shown when the applicant selects "Self Employed". */
export function SelfEmployedSection({ values, errors, setField, markTouched }: SectionProps) {
  return (
    <>
      <FormSection hint={tradeLicense.hint} level="minor" title={tradeLicense.title}>
        <FormField
          error={errors.tradeLicense}
          label={tradeLicense.field.label}
          labelAdornment={<Info />}
        >
          {(control) => (
            <FileUpload
              accept={tradeLicense.accept}
              onBlur={() => {
                markTouched('tradeLicense');
              }}
              onChange={(file) => {
                setField('tradeLicense', file);
              }}
              value={values.tradeLicense}
              {...control}
            />
          )}
        </FormField>
      </FormSection>

      <FormField error={errors.licenseNumber} label={licenseNumber.label}>
        {(control) => (
          <TextInput
            onBlur={() => {
              markTouched('licenseNumber');
            }}
            onChange={(event) => {
              setField('licenseNumber', event.target.value);
            }}
            value={values.licenseNumber}
            {...control}
          />
        )}
      </FormField>

      <FormField error={errors.legalBusinessName} label={legalBusinessName.label}>
        {(control) => (
          <TextInput
            onBlur={() => {
              markTouched('legalBusinessName');
            }}
            onChange={(event) => {
              setField('legalBusinessName', event.target.value);
            }}
            value={values.legalBusinessName}
            {...control}
          />
        )}
      </FormField>

      <FormSection
        description={bankStatement.description}
        hint={bankStatement.hint}
        title={bankStatement.title}
      >
        <FormField
          error={errors.bankStatement}
          label={bankStatement.field.label}
          labelAdornment={<Info />}
        >
          {(control) => (
            <FileUpload
              accept={bankStatement.accept}
              onBlur={() => {
                markTouched('bankStatement');
              }}
              onChange={(file) => {
                setField('bankStatement', file);
              }}
              value={values.bankStatement}
              {...control}
            />
          )}
        </FormField>
      </FormSection>
    </>
  );
}