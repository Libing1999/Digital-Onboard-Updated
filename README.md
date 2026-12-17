# Digital Card Onboarding

Landing page for the Government Solution **Prepaid Card Onboarding Journey**, built with
React 19, TypeScript (strict) and Vite.

## Requirements

- Node.js **22.x** (`.nvmrc` is provided — run `nvm use`)
- Yarn 1.x

## Getting started

```bash
nvm use          # switches to Node 22
yarn install
cp .env.example .env
yarn dev         # http://localhost:3000
```

## Scripts

| Script            | Description                                        |
| ----------------- | -------------------------------------------------- |
| `yarn dev`        | Start the Vite dev server on port 3000             |
| `yarn build`      | Type-check the project and build to `dist/`        |
| `yarn preview`    | Serve the production build on port 4173            |
| `yarn lint`       | Run ESLint (type-aware rules) over the whole repo  |
| `yarn lint:fix`   | Run ESLint with `--fix`                            |
| `yarn typecheck`  | Run `tsc` without emitting                         |

## Environment variables

Only `VITE_`-prefixed variables reach the client bundle. See [`.env.example`](.env.example) for
the full list; every value has a safe fallback in [`src/utils/env.ts`](src/utils/env.ts), so the
app also runs without a `.env` file.

| Variable                     | Purpose                                     |
| ---------------------------- | ------------------------------------------- |
| `VITE_APP_NAME`              | Product name used in the page title         |
| `VITE_COMPANY_NAME`          | Brand name in the logo label and footer     |
| `VITE_DEVELOPERS_GUIDE_URL`  | Footer "Developers Guide" link (external)   |
| `VITE_TERMS_URL`             | Footer "Terms and Conditions" link          |
| `VITE_PRIVACY_URL`           | Footer "Privacy Policy" link                |
| `VITE_ONBOARDING_START_URL`  | Destination of the "Get Started" button     |
| `VITE_API_BASE_URL`          | Onboarding API host                         |
| `VITE_API_USE_MOCK`          | `true` serves requests from the in-app mock |
| `VITE_PRODUCT_CODE`          | `product_code` sent in the payload          |

## Project structure

```
src/
├── assets/         static assets imported by components (see assets/README.md)
├── components/     reusable presentational components, one folder per component
│   ├── Button/            primary / outline / secondary variants
│   ├── Card/              white sheet + tinted panel variants
│   ├── ChoiceChips/       pill radio group (gender)
│   ├── Container/
│   ├── FileUpload/        click-to-upload zone
│   ├── Footer/
│   ├── FormField/         label + control + hint, ids wired for a11y
│   ├── FormSection/       titled block of related fields
│   ├── Header/
│   ├── Icons/             inline SVGs lucide does not cover (UAE flag)
│   ├── InstructionStep/   illustration + caption
│   ├── Logo/
│   ├── OtpInput/          row of single-character code boxes
│   ├── PhoneField/        dial-code prefix + number input
│   ├── RequirementList/
│   ├── RequirementsPanel/
│   ├── SelectInput/
│   ├── Stepper/           journey progress rail (vertical / horizontal)
│   ├── TextInput/
│   ├── Toast/             top-right confirmation, auto-dismissing
│   └── ToggleSwitch/
├── layouts/        page shells
│   ├── JourneyLayout/     progress rail + step content
│   └── MainLayout/        header + content + footer
├── pages/          screen-level components
│   ├── EidDetails/        Verification, "Let's capture your Emirates ID details"
│   ├── EmailVerification/ "Check your email" confirmation
│   ├── FinancialDetails/  step 4, with a sections/ folder per employment status
│   ├── IdentityVerification/ step 3, "Verify your identity"
│   ├── Landing/           "Welcome ..." + document checklist
│   ├── PersonalDetails/   step 1, "Tell us about yourself"
│   ├── SubmissionError/   shown when capture-personal-info does not succeed
│   └── VerifyEmail/       one-time-code entry
├── services/       content/data providers, kept out of the UI layer
├── store/          Zustand stores
├── types/          shared TypeScript types + env typings
├── utils/          helpers (class names, shared class strings, env, logging)
├── App.tsx
├── index.css       Tailwind import + @theme design tokens + base layer
└── main.tsx
```

## Styling

**Tailwind CSS v4**, wired in through the `@tailwindcss/vite` plugin — there is no
`tailwind.config.js` and no PostCSS setup. Everything lives in
[`src/index.css`](src/index.css): the `@theme` block holds the design tokens and the `@layer base`
block the handful of global rules (page gradient, focus ring, reduced motion).

Tokens become utilities automatically, so the palette stays in one place:

| Token | Utility |
| --- | --- |
| `--color-primary: #3767b1` | `bg-primary`, `text-primary`, `border-primary` |
| `--radius-card: 1rem` | `rounded-card` |
| `--shadow-card` | `shadow-card` |
| `--text-form: 0.8125rem` | `text-form` |
| `--container-page: 66rem` | `max-w-page` |

Utility classes go directly on the elements; there are no component `.css` files. Class strings
shared by several components live in [`src/utils/styles.ts`](src/utils/styles.ts) (the input shell)
or as `Record<variant, string>` maps inside the component (`Button`, `Card`).

> **Naming trap:** `text-*` resolves against both `--text-*` (size) and `--color-*` (colour), so a
> size token must never share a name with a colour token. That is why the size tokens are
> `--text-form` / `--text-note` rather than `--text-field`, which would have collided with
> `--color-field`.

Breakpoints are Tailwind's defaults plus `--breakpoint-xs: 30rem` (480px). The layout is written
desktop-first, so it uses `max-*` variants: `max-xs:`, `max-sm:`, `max-md:` (768px), `max-lg:`
(1024px).

## API

Personal information is posted to:

```
POST {VITE_API_BASE_URL}/capture-personal-info
  -> https://demo.onboarding-api.example.com/onboarding/v1/capture-personal-info
```

That host is a **demo placeholder** — the service is not deployed anywhere yet.

The backend is not hosted yet, so `VITE_API_USE_MOCK=true` routes the call to a **local mock**
that answers after ~900 ms. Nothing in the UI knows which one it is talking to.

- [`services/api/client.ts`](src/services/api/client.ts) — `fetch` wrapper + `ApiError`
- [`services/api/onboardingApi.ts`](src/services/api/onboardingApi.ts) — builds the payload and
  chooses mock vs. network
- [`services/api/mock/onboardingMock.ts`](src/services/api/mock/onboardingMock.ts) — ~800 ms delay,
  logs the exact payload, returns an application reference number

### Replacing the mock with the real backend

1. Set `VITE_API_USE_MOCK="false"` in `.env`.
2. Point `VITE_API_BASE_URL` at the host (the path `/capture-personal-info` is
   `PERSONAL_INFORMATION_ENDPOINT` in `onboardingApi.ts`).
3. The service must allow the dev origin (`http://localhost:3000`) via CORS and answer the
   `OPTIONS` preflight that `Content-Type: application/json` triggers.
4. Adjust `CapturePersonalInfoResponse` in [`types/api.ts`](src/types/api.ts) if the response
   differs. `mock/onboardingMock.ts` can then be deleted along with the `useMockApi` branch.

No component changes are required — screens only call `capturePersonalInformation()`.

### State (Zustand)

Journey-wide state lives in [`store/onboardingStore.ts`](src/store/onboardingStore.ts). Read it
with a selector so a component only re-renders when its slice changes:

```ts
const productCode = useOnboardingStore((state) => state.productCode);
const setApplication = useOnboardingStore((state) => state.setApplication);
```

No provider is needed — the store is a module, usable outside React too
(`useOnboardingStore.getState()`).

| Slice | Source |
| --- | --- |
| `productCode`, `requestModeCode` | entry URL, falling back to `VITE_PRODUCT_CODE` / `VITE_REQUEST_MODE_CODE` |
| `transactionId`, `applicationReferenceNumber`, `applicationStatus`, `emailAddress` | the capture-personal-info response |

Neither code is hard-coded in the screen; the entry URL supplies them:

```
/?product_code=ADPAY_DIAMOND_IND&request_mode_code=ONBOARDING_INDIVIDUAL
```

### Console output

Every submit logs the outgoing request and the response, so the payload can be checked against the
contract while the backend is unavailable — see [`utils/logger.ts`](src/utils/logger.ts). Remove
those two calls in `onboardingApi.ts` to silence it.

Request body:

```json
{
  "product_code": "ADPAY_DIAMOND_IND",
  "request_mode_code": "ONBOARDING_INDIVIDUAL",
  "personal_information": {
    "title": "Mr",
    "first_name": "Ahmed",
    "last_name": "Al Mansoori",
    "alias_name": "Ahmed",
    "gender": "M",
    "place_of_birth": "Abu Dhabi",
    "nationality": "ARE",
    "dual_nationality_flag": "Y",
    "dual_nationality_countries": ["EGY", "MAR"],
    "place_of_residence": "Dubai"
  },
  "mobile_number": "0501234029",
  "email_id": "zakir.AlMansoori@google3.com"
}
```

Response:

```json
{
  "transaction_id": "33a5af6a-0bac-422a-8160-aaf2f33ef322",
  "status": "SUCCESS",
  "message": "Verification link sent to your registered email address.",
  "application_reference_number": "WEB_ADPAY_000002",
  "application_status": "NEW_REQUEST",
  "timestamp": "2026-08-10 16:25:38"
}
```

`dual_nationality_countries` is sent empty when the switch is off. On success the message from the
response is shown as a toast in the top-right corner and the journey moves to the next screen.

### Field lengths

From the field specification, kept in
[`services/fieldLengths.ts`](src/services/fieldLengths.ts) and applied as `maxLength` on the
inputs plus a validation check:

| Field | API field | Type | Max | Mandatory |
| --- | --- | --- | --- | --- |
| Title | `title_code` | Dropdown | 10 | Yes |
| First and Last Name | `first_last_name` | String | 200 | Yes |
| Alias / AKA | `alias_name` | String | 100 | No |
| Gender | `gender_code` | String | 10 | Yes |
| Place of Birth | `place_of_birth` | String | 100 | Yes |
| Nationality | `nationality_code` | Dropdown | 3 | Yes |
| Dual Nationality | `dual_nationality_flag` | Boolean | 1 | Yes |
| Countries applicable | `dual_nationality_country_codes` | Multi select | 500 | Conditional |
| Place of Residence | `place_of_residence_code` | Dropdown | 10 | Yes |
| Mobile Number | `mobile_number` | String | 20 | Yes |
| Email Address | `email_address` | String | 320 | Yes |

The mobile input caps typing at **16** characters, so the `+971` prefix added when the payload is
built keeps the value inside the 20-character limit. The multi select is validated on the combined
length of the selected codes.

### Validation

Rules live in [`services/personalInformationValidation.ts`](src/services/personalInformationValidation.ts),
form state in [`hooks/usePersonalInformationForm.ts`](src/hooks/usePersonalInformationForm.ts).

- Every field is required except **Alias / AKA**.
- **First and Last Name** is one input; everything before the first space becomes `first_name` and
  the rest becomes `last_name` (`Ahmed Al Mansoori` → `Ahmed` + `Al Mansoori`). A single word is
  rejected.
- **Dual nationality** — when the switch is on, at least one country must be picked; switching it
  off clears the selection and sends `dual_nationality_flag: "N"` with an empty array.
- **Mobile** — UAE numbers only: nine digits starting with `5`. A leading `0`, spaces and a typed
  `+971` are stripped before validating, and `+971` is prefixed for the payload.
- **Email** — standard format check.

### Submit outcomes

| Outcome | Screen | Message |
| --- | --- | --- |
| `status: "SUCCESS"` | Check your email | toast, top-right, from `response.message` |
| `status: "FAILED"` | Submission error | `response.message` |
| HTTP error / network failure | Submission error | `message` from the error body, else the status line |

The error screen ([`pages/SubmissionError`](src/pages/SubmissionError/SubmissionError.tsx)) renders
whatever the API said — nothing about the wording is hard-coded, only the heading and the
`fallbackMessage` used when a response carries no message at all. **Try again** returns to the form
with the previous answers restored from `personalInformationDraft` in the store.

To exercise both paths against the mock, submit with an email address containing:

- `fail` → 200 with `status: "FAILED"` and a business message
- `error` → HTTP 503, message read from the error body

## Screens

`App.tsx` swaps between screens with local state — **Get Started** opens Personal Information,
**Back** returns to the landing page, **Continue** opens the email verification screen. There is
no router yet; `App.tsx` is the single place to introduce one.

```
Landing ─Get Started─> Personal Information ─Continue─> Check your email ─(open link)─> Verify Email
            <────Back────  ^                                                                 │
                           ╰──────────── Change Email? ───────────────────────────────────╯  │
                                                                                    Verify ──╯
Verify your identity ─Upload Documents─> EID Details ─Continue─> Financial Details
                    <────── Back ───────            <── Back ───
```

**Personal Information is fully functional** — see [API](#api) below. **Financial Details** also
has real behaviour: the employment status select
(`Salaried` / `Self Employed` / `Pensioner & Dependent`) swaps in the matching block of fields from
[`pages/FinancialDetails/sections/`](src/pages/FinancialDetails/sections/).

Otherwise every screen after the landing page is **presentation only**: the fields carry no values,
validation or submission, the selects contain a placeholder option instead of real option lists,
the code boxes do not auto-advance, the "00:59" countdown is static, and the masked address is a
placeholder (`EmailVerification` and `VerifyEmail` both accept a `maskedEmail` prop for when a
real value exists).

The "Check your email" screen has no control in the reference design, since the applicant would
continue from the link in their inbox. To keep the prototype clickable, `EmailVerification`
renders an **"Open the verification link"** text button below the card whenever an
`onOpenVerificationLink` prop is passed — remove that prop in `App.tsx` to hide it.

