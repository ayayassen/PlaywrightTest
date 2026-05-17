# Freightos QA — Playwright Test Suite
## Feature 1: Sign-up Process

---

## Setup

```bash
# 1. Go to your repo
cd C:\Users\fts\QA-Playwright

# 2. Install dependencies (if not already done)
npm install
npx playwright install

# 3. Copy the files from this package into the repo:
#    playwright.config.ts        → root of the repo
#    tests/helpers/signup.page.ts
#    tests/tc001-006.functional.spec.ts
#    tests/tc007-010.validation.spec.ts
#    tests/tc011-013.security-a11y.spec.ts
#    tests/tc014-016.oauth-mobile-ratelimit.spec.ts
```

---

## Running the tests

```bash
# Run all tests (Chrome + Firefox)
npx playwright test

# Run only one spec file
npx playwright test tests/tc001-006.functional.spec.ts

# Run a single test by title
npx playwright test -g "TC-003"

# Run headed (see the browser)
npx playwright test --headed

# Open the HTML report after a run
npx playwright show-report
```

---

## File structure

```
QA-Playwright/
├── playwright.config.ts
└── tests/
    ├── helpers/
    │   └── signup.page.ts          ← shared selectors, page object, test data
    ├── tc001-006.functional.spec.ts
    ├── tc007-010.validation.spec.ts
    ├── tc011-013.security-a11y.spec.ts
    └── tc014-016.oauth-mobile-ratelimit.spec.ts
```

---

## Important notes

### Selectors
The selectors in `signup.page.ts` (inside `SEL`) are **best-guess** based on
common patterns. If a test fails with a "locator not found" error, inspect the
real DOM using:

```bash
npx playwright codegen https://ship.freightos.com
```

Then update the matching entry in `SEL` inside `tests/helpers/signup.page.ts`.

### TC-016 (Rate limiting) — API path
The rate-limit test posts directly to `/api/register`. Update this path to match
the actual registration endpoint (check the Network tab in DevTools when
submitting the real form).

### TC-014 (Google OAuth)
Real OAuth cannot be automated without test credentials. The tests check that
the button exists and opens the correct domain. Full end-to-end OAuth requires
either a mock OAuth server or Google test accounts.

### Selectors that may need updating
| Field           | Current selector                                      |
|-----------------|-------------------------------------------------------|
| Modal/popup     | `[role="dialog"], .modal, [class*="modal"]`           |
| Name field      | `input[name="name"], input[placeholder*="name" i]`    |
| Submit button   | `button[type="submit"], button:has-text("Sign Up")`   |
| Error message   | `[class*="error"], [role="alert"], [aria-live]`       |
| Close button    | `[aria-label="Close"], button:has-text("×")`          |

---

## TC coverage map

| File                                 | TCs covered |
|--------------------------------------|-------------|
| tc001-006.functional.spec.ts         | TC-001 to TC-006 |
| tc007-010.validation.spec.ts         | TC-007 to TC-010 |
| tc011-013.security-a11y.spec.ts      | TC-011 to TC-013 |
| tc014-016.oauth-mobile-ratelimit.spec.ts | TC-014 to TC-016 |
