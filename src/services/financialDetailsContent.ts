import type { SelectOption } from '@/components/SelectInput/SelectInput';

export type EmploymentStatusId = 'salaried' | 'self-employed' | 'pensioner-dependent';

export const employmentStatusOptions: readonly SelectOption[] = [
  { value: 'salaried', label: 'Salaried' },
  { value: 'self-employed', label: 'Self Employed' },
  { value: 'pensioner-dependent', label: 'Pensioner & Dependent' },
];

export const isEmploymentStatusId = (value: string): value is EmploymentStatusId =>
  employmentStatusOptions.some((option) => option.value === value);

/** Every document field on this step takes the same kinds of file. */
const supportedFilesHint = 'Files supported: JPG, JPEG, PNG, PDF. Maximum size: 10 MB';
const supportedFilesAccept = '.jpg,.jpeg,.png,.pdf';

/** Copy for the "Financial Details" step, per employment status. */
export const financialDetailsContent = {
  title: 'Financial Details',
  description: 'Upload the required company documents to proceed with your onboarding.',
  employmentStatus: {
    label: 'Please select your employment status',
    placeholder: 'Employment status',
  },
  salaried: {
    companyName: { label: 'Company Name', placeholder: 'Blue Paradise LLC' },
    payroll: {
      title: 'Payroll Bank Details',
      description: 'Enter the IBAN of the bank account your salary is paid into.',
      iban: { label: 'IBAN', placeholder: 'IBAN', hint: 'Example AE230400000000111000123' },
    },
    monthlyIncome: { label: 'Monthly Salary', placeholder: 'Monthly Salary', hint: 'In UAE Dirhams' },
    proofOfSalary: {
      title: 'Upload Proof of Salary',
      hint: supportedFilesHint,
      accept: supportedFilesAccept,
      field: { label: 'Proof of salary (Pay slip, Bank statement or Salary certificate)' },
    },
  },
  selfEmployed: {
    tradeLicense: {
      title: 'Upload Company Trade License',
      hint: supportedFilesHint,
      accept: supportedFilesAccept,
      field: { label: 'Trade License' },
    },
    licenseNumber: { label: 'License Number' },
    legalBusinessName: { label: 'Legal Business Name' },
    bankStatement: {
      title: 'Bank Statement',
      description: "Upload last 3 months company's bank statement",
      hint: supportedFilesHint,
      accept: supportedFilesAccept,
      field: { label: 'Bank Statement' },
    },
  },
  pensionerDependent: {
    sponsor: {
      title: "Sponsor's Emirates ID Information",
      description: "Upload Sponsor's Emirates ID",
      hint: supportedFilesHint,
      accept: supportedFilesAccept,
      field: { label: "Sponsor's EID" },
    },
    sponsorName: { label: "Sponsor's Name" },
    dateOfBirth: { label: 'Date of Birth' },
    emiratesIdNumber: { label: 'Emirates ID Number' },
    countryOfBirth: { label: 'Select Country of Birth', placeholder: 'Select country' },
  },
  actions: { back: 'Back', continue: 'Continue', submitting: 'Saving...' },
  /** Shown while the saved details are read back. */
  loading: 'Loading your financial details...',
  /** Prefixes on the error line, naming which call failed. */
  failures: {
    upload: 'Uploading your documents failed.',
    capture: 'Saving your financial details failed.',
  },
} as const;