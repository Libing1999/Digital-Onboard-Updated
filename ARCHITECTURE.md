# Digital Card Onboarding — Technical Overview

A code-level walkthrough of the project: every folder, the layering rules, and how a
screen goes from a click to an API call and back.

**Stack:** React 19.2 · TypeScript 5.9 (strict) · Vite 7 · Tailwind CSS v4 · Zustand 5 ·
react-router-dom 7 · lucide-react. Node 22.x, Yarn 1.

~6,700 lines across ~90 source files. No test framework is installed — verification so far
has been manual and browser-driven.

---

## 1. The mental model

The whole app is built on one rule:

> **A page component wires things together. It never holds business logic.**

Everything a screen needs is pulled from a layer beside it:

| Concern | Lives in | Never in |
|---|---|---|
| Copy, labels, dropdown options | `services/*Content.ts` | the JSX |
| Validation rules and messages | `services/*Validation.ts` | the component |
| Form state, touched-tracking, submit | `hooks/use*Form.ts` | the component |
| HTTP shape, endpoints, payload mapping | `services/api/` | the hook |
| Cross-screen data | `store/onboardingStore.ts` | React context or props |
| Reusable styling strings | `utils/styles.ts` | duplicated class lists |

So a page reads as a layout plus bindings. `PersonalDetails.tsx` has no `fetch`, no regex,
and no hard-coded label — it calls `usePersonalInformationForm()` and renders what comes back.

**Why it matters:** when the real API arrives, you change `services/api/`. When the copy
changes, you change one `*Content.ts`. Neither touches a component.

---

## 2. Folder map

```
src/
├── main.tsx                  Entry point: mounts <App> inside <BrowserRouter>
├── App.tsx                   Route table + journey-level callbacks
├── index.css                 Tailwind import, design tokens, base styles
│
├── routes/
│   ├── paths.ts              Every URL as a named constant
│   └── ScrollToTop.tsx       Resets scroll on navigation
│
├── layouts/
│   ├── MainLayout.tsx        Header / main / footer shell + skip link
│   └── JourneyLayout.tsx     Two-column shell: progress rail + content
│
├── pages/                    One folder per screen (14 folders, 15 routed screens)
│   └── FinancialDetails/
│       └── sections/         Sub-forms shown per employment status
│
├── components/               25 presentational components (Button, Card, TextInput…)
│
├── hooks/
│   ├── usePersonalInformationForm.ts
│   ├── useEidDetailsForm.ts
│   └── useCountdown.ts
│
├── services/
│   ├── api/
│   │   ├── client.ts             postJson / postFormData / ApiError
│   │   ├── onboardingApi.ts      One function per endpoint
│   │   └── mock/onboardingMock.ts  Local stand-in for the whole API
│   ├── *Content.ts               Copy and options per screen
│   ├── *Validation.ts            Rules + messages per form
│   ├── onboardingJourney.ts      Stepper definition and per-stage rail states
│   ├── referenceData.ts          Countries, cities, titles
│   ├── fieldLengths.ts           Max lengths from the field spec
│   └── authSession.ts            Access token, module-scoped
│
├── store/onboardingStore.ts  Zustand: session + drafts
├── types/                    Shared interfaces, re-exported from index.ts
└── utils/                    env, logger, validation, classNames, styles, url
```

### Why `services/` holds copy as well as API code

It's the non-React layer: anything a component consumes but doesn't own. Splitting it into
`content/` and `services/` would mean two folders with the same import rules, so it's one.

---

## 3. Routing and the journey

`routes/paths.ts` is the single source of URLs. Nothing constructs a path inline.

```ts
export const paths = {
  landing: '/',
  personalInformation: '/personal-information',
  submissionError: '/submission-error',
  emailSent: '/email-sent',
  verifyEmail: '/verify-email',      // opened by the email link, carries ?token=
  otp: '/otp',
  identityVerification: '/identity-verification',
  eidDetails: '/eid-details',
  financialDetails: '/financial-details',
  additionalDetails: '/additional-details',
  cardDetails: '/card-details',
  review: '/review',
  declaration: '/declaration',
  applicationSubmitted: '/application-submitted',
} as const;
```

### Navigation is owned by App.tsx, not by pages

A page never calls `navigate()`. It takes callbacks — `onBack`, `onContinue` — and `App.tsx`
decides where they lead:

```tsx
<Route
  path={paths.eidDetails}
  element={
    <EidDetails
      onBack={go(paths.identityVerification)}
      onContinue={go(paths.financialDetails)}
    />
  }
/>
```

This keeps the flow readable in one file, and makes a screen reusable at a different point
in the journey without editing it.

### The full flow

```
/  (Landing)
└─ Get Started
   └─ /personal-information ──POST capture-personal-info──┐
                                                          ├─ success → /email-sent
                                                          └─ failure → /submission-error → retry
      /email-sent          "Check your email"
      /verify-email?token= ──POST verify-email──→ /otp
      /otp                 ──POST verify-otp────→ /identity-verification
                           └─ resend: POST send-otp (max 2 resends, 3 codes total)
      /identity-verification → /eid-details
      /eid-details         ──4 sequential calls──→ /financial-details
      /financial-details   → /additional-details   (branches on employment status)
      /additional-details  → /card-details          (FATCA)
      /card-details        → /review
      /review              → /declaration
      /declaration         → acknowledge → clearDrafts() → /application-submitted
```

Unknown paths redirect to `/`.

---

## 4. State: what lives where

Three separate stores, deliberately. Putting them together would leak the access token into
rendered state.

### 4.1 Zustand — `store/onboardingStore.ts`

Data that must survive navigation between screens. Two halves:

**Session** — what the APIs returned:
```ts
transactionId, applicationReferenceNumber, applicationStatus,
emailAddress, maskedEmail, maskedMobileNumber, otpExpirySeconds,
applicationStage, isAuthenticated, identityDocumentsVerified,
cardId, applicationStageId, productCode, requestModeCode
```

**Drafts** — what the applicant typed, so Back restores it:
```ts
drafts: {
  eidDetails: EidDetailsForm | null;
  financialDetails: FinancialDetailsForm | null;
  additionalDetails: AdditionalDetailsForm | null;
  cardDetails: CardDetailsForm | null;
}
```

Read with a selector so a component only re-renders when its own slice changes:

```ts
const draft = useOnboardingStore((state) => state.drafts.eidDetails);
const saveDraft = useOnboardingStore((state) => state.saveDraft);
```

`saveDraft` is generic and type-safe — the screen key constrains the value:

```ts
saveDraft: <TScreen extends keyof OnboardingFormDrafts>(
  screen: TScreen,
  values: OnboardingFormDrafts[TScreen],
) => void;
```

`clearDrafts()` runs when the declaration is acknowledged. There is **no GET API** — nothing
is re-fetched on Back; the store is the only source.

> **Note:** the store is in-memory. A hard page reload resets it, so drafts and the EID
> lock are lost. This is true across the whole journey, not just one screen. Persisting to
> `sessionStorage` would be a small change if you want reload-survival.

### 4.2 Auth session — `services/authSession.ts`

The access token is held in a **module variable**, not in Zustand and not in web storage:

```ts
let session: AuthSession | null = null;

export const authorizationHeader = (): string | null =>
  hasValidAuthSession() && session ? `${session.tokenType} ${session.accessToken}` : null;
```

No component can read it, so it cannot be rendered by accident, and it's gone on refresh.
`verifyOtp` also redacts it before logging:

```ts
logApiResponse(url, { ...response, access_token: response.access_token ? '[redacted]' : '' });
```

### 4.3 Local component state

Everything else — a checkbox, a toast, an open dropdown — stays in `useState`.

---

## 5. The API layer

Three files, strictly layered. Each only knows the one below it.

```
hook  →  onboardingApi.ts  →  client.ts   →  fetch
                          ↘  onboardingMock.ts   (when VITE_API_USE_MOCK ≠ "false")
```

### 5.1 `client.ts` — transport

`postJson` and `postFormData`, plus an `ApiError` carrying the HTTP status. It prefers the
server's own `message` field for error text, falling back to the status line.

`postFormData` deliberately does **not** set `Content-Type` — the browser must set it so the
multipart boundary is generated.

### 5.2 `onboardingApi.ts` — one function per endpoint

Every function follows the same shape:

```ts
export const capturePersonalInformation = async (values, codes) => {
  const payload = buildPersonalInformationPayload(values, codes);
  const url = `${appConfig.apiBaseUrl}${PERSONAL_INFORMATION_ENDPOINT}`;

  logApiRequest(url, payload);                       // logged either way

  try {
    const response = appConfig.useMockApi            // ← the only branch
      ? await mockCapturePersonalInfo(payload)
      : await postJson(PERSONAL_INFORMATION_ENDPOINT, payload);

    logApiResponse(url, response);
    return response;
  } catch (error) {
    logApiError(url, error);
    throw error;
  }
};
```

Endpoints (appended to `VITE_API_BASE_URL`):

| Constant | Path |
|---|---|
| `PERSONAL_INFORMATION_ENDPOINT` | `/capture-personal-info` |
| `VERIFY_EMAIL_ENDPOINT` | `/verify-email` |
| `VERIFY_OTP_ENDPOINT` | `/verify-otp` |
| `SEND_OTP_ENDPOINT` | `/send-otp` |
| `EID_DEDUPE_ENDPOINT` | `/applications/eid-dedupe-check` |
| `DOCUMENTS_ENDPOINT` | `/applications/documents` |
| `CAPTURE_EID_ENDPOINT` | `/applications/capture-eid` |

This file also owns **payload mapping** — camelCase form state → snake_case API contract:

```ts
personal_information: {
  first_name: firstName,          // split from a single "fullName" field
  last_name: lastName,
  dual_nationality_flag: values.hasDualNationality ? 'Y' : 'N',
  ...
},
mobile_number: toNationalMobileNumber(values.mobileNumber),  // 501234029 → 0501234029
```

### 5.2a Logging is development-only

`utils/logger.ts` prints every request and response so payloads can be compared with the API
contract. Those payloads carry personal data — names, Emirates ID numbers, email addresses —
so all three log functions return early outside development:

```ts
export const logApiRequest = (url: string, payload: unknown): void => {
  if (!appConfig.isDevelopment) {
    return;
  }
  ...
};
```

`appConfig.isDevelopment` is `import.meta.env.DEV`, which Vite replaces with a **literal** at
build time. The guard is therefore resolved during bundling, not at runtime: the log bodies
are tree-shaken out, and the production bundle contains no `groupCollapsed` call and none of
the log strings at all.

The access token was already redacted before logging, and remains so.

**Verified:** running the same journey in both modes, `yarn dev` prints 24 console messages
for the EID sequence (including the Emirates ID number) while the production build prints
zero — with both completing the save identically.

### 5.3 `mock/onboardingMock.ts` — the fake backend

Simulates ~900 ms latency, generates transaction ids and reference numbers, and holds the
demo values (`DEMO_OTP`, `DEMO_EMAIL_TOKEN`) so **no screen ever knows them** — deleting this
file with the real API removes them entirely.

It uses `localStorage` under one key to remember the application across the email-link hop
(that link opens a fresh page, so the address has to be looked up — exactly what a real
service does with its database).

Failure paths are triggerable from the email address, so error handling can be demonstrated:

- address contains `fail` → HTTP 200 with `status: "FAILED"` and a business message
- address contains `error` → HTTP 503

### 5.4 Switching to the real backend

1. Set `VITE_API_BASE_URL` to the real host
2. Set `VITE_API_USE_MOCK="false"`
3. Delete `mock/` and its imports

No component changes.

---

## 6. Form architecture

Three layers per form. Illustrated with personal information; EID details is identical in shape.

```
personalInformationValidation.ts   messages + validate() + sanitize()
        ↓
usePersonalInformationForm.ts      state, touched-tracking, submit
        ↓
PersonalDetails.tsx                layout and bindings only
```

### 6.1 The validation service

Pure functions, no React. `validate()` returns **every** error; the hook decides which to show.

`sanitize()` strips characters as they're typed — digits out of name fields, letters out of
number fields — so bad input never enters state.

### 6.2 The hook — showing errors at the right moment

The rule: **never shout at an untouched field.** Three pieces of state cooperate:

```ts
const [touched, setTouched]         = useState<TouchedFields>({});
const [focusedField, setFocusedField] = useState<keyof Form | null>(null);
const [hasSubmitted, setHasSubmitted] = useState(false);
```

`allErrors` holds every problem. `errors` — what the UI sees — is filtered:

```ts
return Object.fromEntries(
  Object.entries(allErrors).filter(([key]) => {
    const field = key as keyof Form;
    return (hasSubmitted || touched[field]) && !isBeingTyped(field);
  }),
);
```

Which yields:

- untouched field → silent
- typing a half-finished value → silent (`isBeingTyped` suppresses it)
- blur → error appears
- valid again → error clears immediately
- submit → everything shows, focus jumps to the first invalid field

Fields can be filled in any order.

### 6.3 Length limits

`fieldLengths.ts` is the single source for both the input's `maxLength` and the validation.
The hook also clamps in `setField`, because `maxLength` doesn't cover **paste, autofill or
programmatic** values:

```ts
const clampToMaxLength = (field, value) => {
  const max = TEXT_FIELD_MAX_LENGTHS[field];
  if (max === undefined || typeof value !== 'string' || value.length <= max) return value;
  return value.slice(0, max);
};
```

This is what makes "the 101st character is not accepted" true in every input path.

### 6.4 Double-submit guard

A `useRef` flag, not state — it must be readable synchronously, before React re-renders:

```ts
const inFlight = useRef(false);
if (inFlight.current) return;
inFlight.current = true;
```

---

## 7. The EID submission sequence

The most complex flow: **four calls, strictly sequential**, each feeding the next. No
parallelism — later calls need ids from earlier ones.

```
1. POST /applications/eid-dedupe-check   → card_id
2. POST /applications/documents          → document_id   (EID_FRONT, multipart)
3. POST /applications/documents          → document_id   (EID_BACK,  multipart)
4. POST /applications/capture-eid        ← card_id + both document_ids
```

Implemented in `useEidDetailsForm.ts` as `submitSequence`. Each step has its own try/catch and
**stops the sequence on first failure**, prefixing the message so the applicant knows which
step broke:

```ts
try {
  const dedupe = await eidDedupeCheck(form.eidNumber);
  if (dedupe.status !== 'SUCCESS') {
    setSubmitError(`${failures.dedupe} ${dedupe.message}`);
    return;                                   // steps 2–4 never run
  }
  cardId = dedupe.card_id;
} catch (error) {
  setSubmitError(describeFailure(failures.dedupe, error, 'Please try again.'));
  return;
}
```

### The post-save lock

Once capture succeeds, `identityDocumentsVerified` is set and the Emirates ID number and both
uploads become non-editable. The lock is **per field, keyed on whether that field holds data**:

```ts
const isEidNumberLocked = isSaved && values.eidNumber.length > 0;
// and per upload:
locked={isSaved && values[field] !== null}
```

An empty field stays editable even after a save. Everything else on the screen stays editable.

One subtlety in the store — `capture-eid` may omit the confirmation flag, so a successful
capture counts as verified unless explicitly denied:

```ts
identityDocumentsVerified: response.identity_documents_verified !== 'N',
```

---

## 8. Styling

Tailwind v4, configured **in CSS** (`index.css`) via `@theme` — there is no `tailwind.config.js`.

Design tokens become utilities automatically: `--color-primary` → `bg-primary`,
`--radius-card` → `rounded-card`.

Breakpoints are **desktop-first** using `max-*` variants: `max-md:text-[1.375rem]` means
"below md". Base classes describe the desktop layout.

### `utils/styles.ts` — shared field styling

```ts
export const fieldShell   = /* border, height, hover, focus — no background */;
export const fieldSurface = 'bg-surface';        // the default white
export const lockedField  = '[&&]:bg-chip …';    // opt-in grey for saved values
export const fieldControl = /* the inner input */;
```

**Two traps worth knowing about**, both hit during development:

1. **`cx` is a plain join, not `tailwind-merge`.** Conflicting utilities both land in the
   class list and CSS source order decides the winner. That's why `fieldShell` carries no
   background — a colour there would collide with `lockedField`.

2. **Source order beat class order.** `.bg-surface` is emitted after `.bg-chip`, so it won at
   equal specificity regardless of order. `lockedField` uses the doubled-selector variant
   `[&&]:bg-chip`, which compiles to `.x.x { … }` — double specificity, immune to ordering.

The same collision caused earlier bugs where `Card`'s padding beat the page's, and `Button`'s
border beat a variant's. If a Tailwind class "isn't applying", suspect this first.

### The folded-paper background

Three screens (`/email-sent`, `/otp`, `/application-submitted`) use a four-layer gradient
canvas with two diagonal creases; every other screen keeps the original blue gradient. It's
opt-in via a marker class, because the gradient must sit on `body` to cover the viewport:

```css
body:has(.folded-canvas) { background: /* 4 layers */; }
```

The three pages add `folded-canvas` to their root `Container`.

---

## 9. Components

25 presentational components. They take props, render markup, and hold no business logic.

Form controls share `fieldShell` + `fieldControl`, so border, height, hover and focus are
written once. Notable ones:

- **`FormField`** — label + control + error, using a render prop so the control receives the
  generated id and `aria-invalid` wiring:
  ```tsx
  <FormField label="Nationality">
    {(control) => <SelectInput options={countries} {...control} />}
  </FormField>
  ```
- **`FileUpload`** — controlled or uncontrolled; `locked` renders a grey non-interactive row
- **`OtpInput`** — six boxes, select-on-focus so a digit can be overwritten
- **`Stepper`** — progress rail; vertical on desktop, horizontal below `lg`

Icons come from `lucide-react` rather than hand-rolled SVG.

---

## 10. Accessibility

Built in, not retrofitted:

- Semantic landmarks, skip-to-content link, one `<h1>` per screen
- Every input has a real `<label>`; ids generated with React 19's `useId`
- Errors carry `aria-invalid` and are announced; submit moves focus to the first invalid field
- The declaration checkboxes are real `<input type="checkbox">` visually replaced — so Tab and
  Space work natively (verified in-browser)
- `role="status"` on the confirmation message, `role="alert"` on errors
- Visible focus rings via `:focus-visible`
- `prefers-reduced-motion` disables animation

> One caveat: `Checkbox` uses `sr-only` inputs, so automated tooling may report them as hidden.
> They are keyboard-reachable and screen-reader-visible; only pointer-clicks must target the label.

---

## 11. TypeScript configuration

Strict, plus four flags that catch real bugs:

| Flag | Effect |
|---|---|
| `strict` | the usual family |
| `noUncheckedIndexedAccess` | `arr[0]` is `T \| undefined` |
| `exactOptionalPropertyTypes` | `{ a?: string }` won't accept `undefined` |
| `verbatimModuleSyntax` | type imports must say `import type` |

`exactOptionalPropertyTypes` is why optional props are spread conditionally rather than passed
as possibly-undefined:

```tsx
{...(submissionErrorMessage ? { message: submissionErrorMessage } : {})}
```

No `any` in the codebase. ESLint 9 flat config with `recommendedTypeChecked`.

---

## 12. Commands

```bash
yarn dev         # Vite dev server, port 3000
yarn build       # tsc -b && vite build → dist/
yarn preview     # serve the build, port 4173
yarn lint        # eslint .
yarn typecheck   # tsc -b --noEmit
```

`@` is aliased to `src/` in both `vite.config.ts` and `tsconfig`.

---

## 13. Where to make common changes

| Task | File |
|---|---|
| Point at the real API | `.env` → `VITE_API_BASE_URL`, `VITE_API_USE_MOCK="false"` |
| Add an endpoint | `services/api/onboardingApi.ts` (+ mock while unhosted) |
| Change a label or option list | the screen's `services/*Content.ts` |
| Change a validation rule | the screen's `services/*Validation.ts` |
| Change a max length | `services/fieldLengths.ts` |
| Add a screen | `pages/`, then `routes/paths.ts`, then a `<Route>` in `App.tsx` |
| Change the progress rail | `services/onboardingJourney.ts` |
| Change a colour or radius | `@theme` block in `index.css` |
| Persist a new field across screens | `types/formDrafts.ts` + `saveDraft` in the page |

---

## 14. Known gaps

Honest list of what is not done:

- **No tests.** No framework installed; verification has been manual browser checks.
- **In-memory state.** A reload resets the store — drafts and the EID lock are lost.
- **Screens 4–7 are UI-only.** Financial, Additional, Card Details and Review have no submit
  API; they store drafts and navigate. Review renders static data from `reviewContent.ts`.
- **Declaration has no submit call** — Acknowledge clears drafts and navigates.
- **`/application-submitted` is reachable directly**, with no guard proving a submit happened.
- **Stepper overflows ~10px at exactly 768px**, causing a sideways scroll on `/review`,
  `/card-details` and `/declaration`.
- **Declaration document links are placeholder anchors** (`#terms-and-conditions`).
- The Key Facts statement reproduces a typo from the reference design (`"1 have read"`),
  kept deliberately rather than silently editing legal copy.
- **Security:** `.env` is committed and in git history, and `.gitignore` covers `.env.*.local`
  but not plain `.env`. (PII console logging is resolved — see §5.2a.)
