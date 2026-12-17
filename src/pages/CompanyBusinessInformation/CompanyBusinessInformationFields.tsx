import { Plus, Trash2 } from 'lucide-react';
import { useCallback } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { ChoiceChips } from '@/components/ChoiceChips/ChoiceChips';
import { DateInput } from '@/components/DateInput/DateInput';
import { FormField } from '@/components/FormField/FormField';
import { MultiSelect } from '@/components/MultiSelect/MultiSelect';
import { SelectInput } from '@/components/SelectInput/SelectInput';
import { Stepper } from '@/components/Stepper/Stepper';
import { TextInput } from '@/components/TextInput/TextInput';
import { useCompanyBusinessInformationForm } from '@/hooks/useCompanyBusinessInformationForm';
import { JourneyLayout } from '@/layouts/JourneyLayout/JourneyLayout';
import {
  companyBusinessInformationContent,
  yesNoOptions,
} from '@/services/companyBusinessInformationContent';
import {
  COMPANY_BUSINESS_MAX_LENGTHS as maxLengths,
  MAX_SHAREHOLDERS,
} from '@/services/companyBusinessInformationValidation';
import { maxDateOfBirth } from '@/services/eidDetailsValidation';
import { additionalStageStatuses, getJourneySteps } from '@/services/onboardingJourney';
import { useLookupStore } from '@/store/lookupStore';
import type { CompanyBusinessInformationForm } from '@/types';

const { title, holding, industrialSector, countries, shareholders, actions } =
  companyBusinessInformationContent;

const cellClasses = 'px-2 py-2.5 align-top';
/**
 * The serial number sits on a 40px line - the height of the inputs beside it -
 * so it lines up with them, and stays level with them when a row shows errors.
 */
const serialCellClasses = `${cellClasses} text-note leading-10 text-muted`;
const headerClasses = 'px-2 py-2.5 text-start text-note font-medium text-ink';

export interface CompanyBusinessInformationFieldsProps {
  /** What the fields start with: the read-back, or the defaults. */
  initialValues: CompanyBusinessInformationForm;
  /** What the service already holds; Continue skips the call while they match. */
  savedValues?: CompanyBusinessInformationForm | null | undefined;
  /** Returns to the previous screen of the journey. */
  onBack?: (() => void) | undefined;
  /** Runs once the service has accepted the answers. */
  onContinue?: (() => void) | undefined;
}

/** The corporate journey's Company Business Information form. */
export function CompanyBusinessInformationFields({
  initialValues,
  savedValues,
  onBack,
  onContinue,
}: CompanyBusinessInformationFieldsProps) {
  const nationalities = useLookupStore((state) => state.nationalities);

  const handleSuccess = useCallback(() => {
    onContinue?.();
  }, [onContinue]);

  const {
    values,
    errors,
    submitError,
    isSubmitting,
    setField,
    setCountries,
    setShareholderField,
    addShareholder,
    removeShareholder,
    markTouched,
    handleSubmit,
  } = useCompanyBusinessInformationForm({
    initialValues,
    savedValues,
    onSuccess: handleSuccess,
  });

  return (
    <JourneyLayout
      rail={
        <Stepper
          activeStepId="additional-details"
          activeSubStepId="company-business-information"
          stepStatuses={additionalStageStatuses}
          steps={getJourneySteps()}
        />
      }
    >
      <Card as="section" padding="step">
        <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
          {title}
        </h1>

        <form className="mt-6" noValidate onSubmit={handleSubmit}>
          <p className="max-w-2xl text-xs leading-snug text-muted">{holding.label}</p>
          <ChoiceChips
            className="mt-3"
            error={errors.isHoldingCompany}
            hiddenLegend
            legend={holding.label}
            name="holding-company"
            onChange={(next) => {
              setField('isHoldingCompany', next);
              markTouched('isHoldingCompany');
            }}
            options={yesNoOptions}
            value={values.isHoldingCompany}
          />

          {/* The sector and the countries follow a "Yes". */}
          {values.isHoldingCompany === 'Y' ? (
            <div className="mt-6 flex flex-col gap-5">
              <FormField error={errors.industrialSector} label={industrialSector.label}>
                {(control) => (
                  <TextInput
                    maxLength={maxLengths.industrialSector}
                    onBlur={() => {
                      markTouched('industrialSector');
                    }}
                    onChange={(event) => {
                      setField('industrialSector', event.target.value);
                    }}
                    value={values.industrialSector}
                    {...control}
                  />
                )}
              </FormField>

              <FormField error={errors.countriesOfOperation} label={countries.label}>
                {(control) => (
                  <MultiSelect
                    label={countries.label}
                    onChange={(next) => {
                      setCountries(next);
                      markTouched('countriesOfOperation');
                    }}
                    options={nationalities}
                    placeholder={countries.placeholder}
                    value={values.countriesOfOperation}
                    {...control}
                  />
                )}
              </FormField>
            </div>
          ) : null}

          <section className="mt-8">
            <h2 className="text-[1.0625rem] font-semibold leading-snug text-ink">
              {shareholders.title}
            </h2>

            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-ink">{shareholders.subtitle}</p>

              {/* Not in the design: adds another row, up to the tenth. */}
              <button
                className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-field border border-back/25 bg-back-surface text-back transition-colors duration-150 hover:border-back/40 hover:bg-back/8 disabled:cursor-not-allowed disabled:opacity-50 [&>svg]:size-4"
                disabled={values.shareholders.length >= MAX_SHAREHOLDERS}
                onClick={addShareholder}
                type="button"
              >
                <Plus aria-hidden="true" />
                <span className="sr-only">{shareholders.addLabel}</span>
              </button>
            </div>

            {/* Fixed layout, so the six columns share the width instead of
                scrolling sideways. */}
            <div className="mt-2 rounded-panel border border-line">
              <table className="w-full table-fixed border-collapse">
                <thead className="bg-surface-subtle">
                  <tr>
                    <th className={`${headerClasses} w-10`} scope="col">
                      {shareholders.columns.serial}
                    </th>
                    <th className={`${headerClasses} w-[19%]`} scope="col">
                      {shareholders.columns.name}
                    </th>
                    <th className={`${headerClasses} w-[17%]`} scope="col">
                      {shareholders.columns.nationality}
                    </th>
                    {/* Wide enough for the whole DD/MM/YYYY plus the calendar icon. */}
                    <th className={`${headerClasses} w-[22%]`} scope="col">
                      {shareholders.columns.dateOfBirth}
                    </th>
                    <th className={`${headerClasses} w-[13%]`} scope="col">
                      {shareholders.columns.percentage}
                    </th>
                    <th className={`${headerClasses} w-[16%]`} scope="col">
                      {shareholders.columns.signatory}
                    </th>
                    {/* Not in the design: holds the remove button. */}
                    <th className={`${headerClasses} w-10`} scope="col">
                      <span className="sr-only">{shareholders.removeLabel}</span>
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {values.shareholders.map((shareholder, index) => {
                    const rowErrors = errors.rows?.[index] ?? {};
                    const key = (field: string): string => `${String(index)}.${field}`;

                    return (
                      <tr className="border-t border-line" key={shareholder.id}>
                        <td className={serialCellClasses}>{index + 1}</td>

                        <td className={cellClasses}>
                          <TextInput
                            aria-invalid={rowErrors.name ? true : undefined}
                            aria-label={`${shareholders.columns.name} ${String(index + 1)}`}
                            maxLength={maxLengths.shareholderName}
                            onBlur={() => {
                              markTouched(key('name'));
                            }}
                            onChange={(event) => {
                              setShareholderField(index, 'name', event.target.value);
                            }}
                            value={shareholder.name}
                          />
                          {rowErrors.name ? (
                            <p className="mt-1 text-form text-danger" role="alert">
                              {rowErrors.name}
                            </p>
                          ) : null}
                        </td>

                        <td className={cellClasses}>
                          <SelectInput
                            aria-invalid={rowErrors.nationality ? true : undefined}
                            aria-label={`${shareholders.columns.nationality} ${String(index + 1)}`}
                            onBlur={() => {
                              markTouched(key('nationality'));
                            }}
                            onChange={(event) => {
                              setShareholderField(index, 'nationality', event.target.value);
                            }}
                            options={nationalities}
                            placeholder={shareholders.nationalityPlaceholder}
                            value={shareholder.nationality}
                          />
                          {rowErrors.nationality ? (
                            <p className="mt-1 text-form text-danger" role="alert">
                              {rowErrors.nationality}
                            </p>
                          ) : null}
                        </td>

                        <td className={cellClasses}>
                          <DateInput
                            aria-invalid={rowErrors.dateOfBirth ? true : undefined}
                            aria-label={`${shareholders.columns.dateOfBirth} ${String(index + 1)}`}
                            max={maxDateOfBirth()}
                            onBlur={() => {
                              markTouched(key('dateOfBirth'));
                            }}
                            onChange={(next) => {
                              setShareholderField(index, 'dateOfBirth', next);
                            }}
                            value={shareholder.dateOfBirth}
                          />
                          {rowErrors.dateOfBirth ? (
                            <p className="mt-1 text-form text-danger" role="alert">
                              {rowErrors.dateOfBirth}
                            </p>
                          ) : null}
                        </td>

                        <td className={cellClasses}>
                          <TextInput
                            aria-invalid={rowErrors.shareholdingPercentage ? true : undefined}
                            aria-label={`${shareholders.columns.percentage} ${String(index + 1)}`}
                            inputMode="numeric"
                            maxLength={maxLengths.shareholdingPercentage}
                            onBlur={() => {
                              markTouched(key('shareholdingPercentage'));
                            }}
                            onChange={(event) => {
                              setShareholderField(
                                index,
                                'shareholdingPercentage',
                                event.target.value,
                              );
                            }}
                            value={shareholder.shareholdingPercentage}
                          />
                          {rowErrors.shareholdingPercentage ? (
                            <p className="mt-1 text-form text-danger" role="alert">
                              {rowErrors.shareholdingPercentage}
                            </p>
                          ) : null}
                        </td>

                        <td className={cellClasses}>
                          <SelectInput
                            aria-invalid={rowErrors.isSignatory ? true : undefined}
                            aria-label={`${shareholders.columns.signatory} ${String(index + 1)}`}
                            onBlur={() => {
                              markTouched(key('isSignatory'));
                            }}
                            onChange={(event) => {
                              setShareholderField(index, 'isSignatory', event.target.value);
                            }}
                            options={yesNoOptions}
                            placeholder={shareholders.nationalityPlaceholder}
                            value={shareholder.isSignatory}
                          />
                          {rowErrors.isSignatory ? (
                            <p className="mt-1 text-form text-danger" role="alert">
                              {rowErrors.isSignatory}
                            </p>
                          ) : null}
                        </td>

                        <td className={cellClasses}>
                          {/* The table always keeps one row, so the last one
                              cannot be removed. */}
                          {/* 28px button, nudged down 6px to centre it on the
                              40px inputs beside it. */}
                          <button
                            className="mt-1.5 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-field border border-line bg-surface text-muted transition-colors duration-150 hover:border-danger hover:text-danger disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-muted [&>svg]:size-4"
                            disabled={values.shareholders.length <= 1}
                            onClick={() => {
                              removeShareholder(index);
                            }}
                            type="button"
                          >
                            <Trash2 aria-hidden="true" />
                            <span className="sr-only">{`${shareholders.removeLabel} ${String(
                              index + 1,
                            )}`}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {errors.shareholders ? (
              <p className="mt-2 text-form text-danger" role="alert">
                {errors.shareholders}
              </p>
            ) : null}

            {errors.shareholdingTotal ? (
              <p className="mt-2 text-form text-danger" role="alert">
                {errors.shareholdingTotal}
              </p>
            ) : null}
          </section>

          {submitError ? (
            <p
              className="mt-6 max-w-lg rounded-field border border-danger-line bg-danger-surface px-4 py-3 text-form text-danger"
              role="alert"
            >
              {submitError}
            </p>
          ) : null}

          <div className="mt-10 flex justify-end gap-3 max-xs:flex-col-reverse [&>button]:min-w-22">
            <Button disabled={isSubmitting} variant="outline" onClick={onBack}>
              {actions.back}
            </Button>
            {/* Always available, as on the other screens: pressing it with
                something missing shows every message at once. */}
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? actions.submitting : actions.continue}
            </Button>
          </div>
        </form>
      </Card>
    </JourneyLayout>
  );
}