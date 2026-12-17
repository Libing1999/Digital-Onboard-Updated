import { Info } from 'lucide-react';

import { DateInput } from '@/components/DateInput/DateInput';
import { FileUpload } from '@/components/FileUpload/FileUpload';
import { FormField } from '@/components/FormField/FormField';
import { FormSection } from '@/components/FormSection/FormSection';
import { SelectInput } from '@/components/SelectInput/SelectInput';
import { TextInput } from '@/components/TextInput/TextInput';
import { financialDetailsContent } from '@/services/financialDetailsContent';
import {
  EMIRATES_ID_LENGTH,
  maxSponsorDateOfBirth,
} from '@/services/financialDetailsValidation';
import { useLookupStore } from '@/store/lookupStore';
import { isMaskedValue } from '@/utils/validation';

import type { SectionProps } from './sectionProps';

const { sponsor, sponsorName, dateOfBirth, emiratesIdNumber, countryOfBirth } =
  financialDetailsContent.pensionerDependent;

/** Fields shown when the applicant selects "Pensioner & Dependent". */
export function PensionerDependentSection({
  values,
  errors,
  setField,
  markTouched,
}: SectionProps) {
  const nationalities = useLookupStore((state) => state.nationalities);

  return (
    <>
      <FormSection description={sponsor.description} hint={sponsor.hint} title={sponsor.title}>
        <FormField
          error={errors.sponsorEid}
          label={sponsor.field.label}
          labelAdornment={<Info />}
        >
          {(control) => (
            <FileUpload
              accept={sponsor.accept}
              onBlur={() => {
                markTouched('sponsorEid');
              }}
              onChange={(file) => {
                setField('sponsorEid', file);
              }}
              value={values.sponsorEid}
              {...control}
            />
          )}
        </FormField>
      </FormSection>

      <FormField error={errors.sponsorName} label={sponsorName.label}>
        {(control) => (
          <TextInput
            onBlur={() => {
              markTouched('sponsorName');
            }}
            onChange={(event) => {
              setField('sponsorName', event.target.value);
            }}
            value={values.sponsorName}
            {...control}
          />
        )}
      </FormField>

      <FormField error={errors.sponsorDateOfBirth} label={dateOfBirth.label}>
        {(control) => (
          <DateInput
            max={maxSponsorDateOfBirth()}
            onBlur={() => {
              markTouched('sponsorDateOfBirth');
            }}
            onChange={(next) => {
              setField('sponsorDateOfBirth', next);
            }}
            value={values.sponsorDateOfBirth}
            {...control}
          />
        )}
      </FormField>

      <FormField error={errors.sponsorEmiratesIdNumber} label={emiratesIdNumber.label}>
        {(control) => (
          <TextInput
            inputMode="numeric"
            maxLength={EMIRATES_ID_LENGTH}
            onBlur={() => {
              markTouched('sponsorEmiratesIdNumber');
            }}
            onChange={(event) => {
              setField('sponsorEmiratesIdNumber', event.target.value);
            }}
            // A masked number from the read-back is offered for replacing, so
            // typing overwrites it instead of editing the asterisks.
            onFocus={(event) => {
              if (isMaskedValue(values.sponsorEmiratesIdNumber)) {
                event.target.select();
              }
            }}
            value={values.sponsorEmiratesIdNumber}
            {...control}
          />
        )}
      </FormField>

      <FormField error={errors.sponsorCountryOfBirth} label={countryOfBirth.label}>
        {(control) => (
          <SelectInput
            onBlur={() => {
              markTouched('sponsorCountryOfBirth');
            }}
            onChange={(event) => {
              setField('sponsorCountryOfBirth', event.target.value);
            }}
            options={nationalities}
            placeholder={countryOfBirth.placeholder}
            value={values.sponsorCountryOfBirth}
            {...control}
          />
        )}
      </FormField>
    </>
  );
}