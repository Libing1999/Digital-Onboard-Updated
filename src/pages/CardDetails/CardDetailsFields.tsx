import { useCallback } from 'react';

import { Button } from '@/components/Button/Button';
import { Card } from '@/components/Card/Card';
import { ChoiceChips } from '@/components/ChoiceChips/ChoiceChips';
import { FormField } from '@/components/FormField/FormField';
import { SelectInput } from '@/components/SelectInput/SelectInput';
import { TextInput } from '@/components/TextInput/TextInput';
import { useCaptureForm } from '@/hooks/useCaptureForm';
import { captureCardDetails } from '@/services/api/onboardingApi';
import { cardDetailsContent, languageOptions } from '@/services/cardDetailsContent';
import { sanitizeCardDetailsValue, validateCardDetails } from '@/services/cardDetailsValidation';
import { emirateOptions } from '@/services/referenceData';
import { isCorporateJourney } from '@/services/sessionCodes';
import type { CardDetailsForm } from '@/types';

const {
  title,
  embossedName,
  companyEmbossedName,
  individualEmbossedName,
  sections,
  communication,
  address,
  actions,
  failures,
} = cardDetailsContent;

/** The corporate card carries the company name as well as the applicant's. */
const isCorporate = isCorporateJourney();

/** The four address lines, in order; only the first two are required. */
const addressLines = [
  { field: 'addressLine1', placeholder: address.line1.placeholder, hint: address.line1.hint },
  { field: 'addressLine2', placeholder: address.line2.placeholder, hint: address.line2.hint },
  { field: 'addressLine3', placeholder: address.line3.placeholder, hint: address.line3.hint },
  { field: 'addressLine4', placeholder: address.line4.placeholder, hint: address.line4.hint },
] as const;

export interface CardDetailsFieldsProps {
  /** What the fields start with: a draft, the read-back, or the defaults. */
  initialValues: CardDetailsForm;
  /** What the service already holds; Continue skips the call while they match. */
  savedValues?: CardDetailsForm | null | undefined;
  /** Returns to the previous screen of the journey. */
  onBack?: (() => void) | undefined;
  /** Moves on to the next screen of the journey. */
  onContinue?: (() => void) | undefined;
}

/** The Card Details & Address form. */
export function CardDetailsFields({
  initialValues,
  savedValues,
  onBack,
  onContinue,
}: CardDetailsFieldsProps) {
  const handleSuccess = useCallback(() => {
    onContinue?.();
  }, [onContinue]);

  const { values, errors, submitError, isSubmitting, setField, markTouched, handleSubmit } =
    useCaptureForm({
      initialValues,
      savedValues,
      validate: validateCardDetails,
      sanitize: sanitizeCardDetailsValue,
      submit: captureCardDetails,
      failurePrefix: failures.capture,
      onSuccess: handleSuccess,
    });

  return (
    <Card as="section" padding="step">
      <h1 className="text-[1.625rem] font-semibold leading-tight text-ink max-md:text-[1.375rem]">
        {title}
      </h1>

      <form className="mt-8 flex flex-col gap-5" noValidate>
        {/* Two names on a corporate card, so each gets a heading of its own. */}
        <h2 className="text-[1.0625rem] font-semibold leading-snug text-ink">
          {isCorporate ? sections.applicant : individualEmbossedName.heading}
        </h2>

        <FormField
          error={errors.embossedName}
          hint={embossedName.hint}
          label={isCorporate ? embossedName.label : individualEmbossedName.label}
        >
          {(control) => (
            <TextInput
              maxLength={embossedName.maxLength}
              onBlur={() => {
                markTouched('embossedName');
              }}
              onChange={(event) => {
                setField('embossedName', event.target.value);
              }}
              // The individual card asks the question in the label instead.
              {...(isCorporate ? { placeholder: embossedName.placeholder } : {})}
              value={values.embossedName}
              {...control}
            />
          )}
        </FormField>

        {isCorporate ? (
          <>
            <h2 className="mt-3 text-[1.0625rem] font-semibold leading-snug text-ink">
              {sections.company}
            </h2>

            <FormField
              error={errors.companyEmbossedName}
              hint={companyEmbossedName.hint}
              label={companyEmbossedName.label}
            >
              {(control) => (
                <TextInput
                  maxLength={companyEmbossedName.maxLength}
                  onBlur={() => {
                    markTouched('companyEmbossedName');
                  }}
                  onChange={(event) => {
                    setField('companyEmbossedName', event.target.value);
                  }}
                  value={values.companyEmbossedName}
                  {...control}
                />
              )}
            </FormField>
          </>
        ) : null}

        <div>
          <p className="text-xs font-medium text-ink">{communication.label}</p>
          <p className="mt-2 text-note text-muted">{communication.description}</p>
          <ChoiceChips
            className="mt-3"
            hiddenLegend
            legend={communication.description}
            name="communication-language"
            onChange={(next) => {
              setField('language', next);
            }}
            options={languageOptions}
            value={values.language}
          />
        </div>

        <section className="mt-3">
          {isCorporate ? (
            <h2 className="mb-4 text-[1.0625rem] font-semibold leading-snug text-ink">
              {address.title}
            </h2>
          ) : null}

          <fieldset className="min-w-0 border-0 p-0">
            <legend className="mb-2 p-0 text-xs font-medium text-ink">
              {address.residential.label}
            </legend>

            <div className="flex max-w-72 flex-col gap-4">
              {addressLines.map(({ field, placeholder, hint }) => (
                <div key={field}>
                  <TextInput
                    aria-invalid={errors[field] ? true : undefined}
                    aria-label={placeholder}
                    onBlur={() => {
                      markTouched(field);
                    }}
                    onChange={(event) => {
                      setField(field, event.target.value);
                    }}
                    placeholder={placeholder}
                    value={values[field]}
                  />
                  {hint ? (
                    <p className="mt-1 text-note text-muted">{hint}</p>
                  ) : null}
                  {errors[field] ? (
                    <p className="mt-1 text-form text-danger" role="alert">
                      {errors[field]}
                    </p>
                  ) : null}
                </div>
              ))}

              <div>
                <TextInput
                  aria-invalid={errors.city ? true : undefined}
                  aria-label={address.city.placeholder}
                  onBlur={() => {
                    markTouched('city');
                  }}
                  onChange={(event) => {
                    setField('city', event.target.value);
                  }}
                  placeholder={address.city.placeholder}
                  value={values.city}
                />
                {errors.city ? (
                  <p className="mt-1 text-form text-danger" role="alert">
                    {errors.city}
                  </p>
                ) : null}
              </div>

              <div>
                <SelectInput
                  aria-invalid={errors.emirate ? true : undefined}
                  aria-label={address.emirate.placeholder}
                  onBlur={() => {
                    markTouched('emirate');
                  }}
                  onChange={(event) => {
                    setField('emirate', event.target.value);
                  }}
                  options={emirateOptions}
                  placeholder={address.emirate.placeholder}
                  value={values.emirate}
                />
                {errors.emirate ? (
                  <p className="mt-1 text-form text-danger" role="alert">
                    {errors.emirate}
                  </p>
                ) : null}
              </div>
            </div>
          </fieldset>
        </section>

        {submitError ? (
          <p className="text-form text-danger" role="alert">
            {submitError}
          </p>
        ) : null}

        <div className="mt-10 flex justify-end gap-3 max-xs:flex-col-reverse [&>button]:min-w-22">
          <Button disabled={isSubmitting} variant="outline" onClick={onBack}>
            {actions.back}
          </Button>
          <Button disabled={isSubmitting} onClick={handleSubmit}>
            {isSubmitting ? actions.submitting : actions.continue}
          </Button>
        </div>
      </form>
    </Card>
  );
}