/**
 * TC-001  Successful sign-up — happy path
 * TC-002  Get Started button opens sign-up popup
 * TC-003  Duplicate email registration is blocked
 * TC-004  Popup dismissal (X button / overlay click / Escape key)
 * TC-005  Empty form submission is blocked
 * TC-006  Invalid email formats are rejected
 */

import { test, expect } from "../fixtures/fixtures";
import { VALID, ONBOARDING, INVALID_EMAILS, uniqueEmail } from "../test-data/test-data";

// ─── TC-002 ───────────────────────────────────────────────────────────────────
// No beforeEach — this test IS the act of opening the popup.
test.describe("TC-002 | Get Started button", () => {

  test("opens sign-up popup", async ({ signupActions, signupAssert }) => {
    await signupActions.goto();
    await signupAssert.getStartedBtnIsVisible();
    await signupActions.getStartedBtn().first().click();
    await signupAssert.modalIsVisible();
    await signupAssert.emailFieldIsVisible();
  });

});

// ─── TC-001 ───────────────────────────────────────────────────────────────────
// No beforeEach — after submit the page navigates away.
test.describe("TC-001 | Successful sign-up", () => {

  test("happy path", async ({ signupActions, signupAssert }) => {
    await signupActions.goto();
    await signupActions.openPopup();
    await signupActions.fillAndSubmit({ email: uniqueEmail(), password: VALID.password });

    // Step 2 — onboarding modal
    await signupAssert.onboardingIsVisible();
    await signupActions.fillOnboarding(ONBOARDING);

    // Step 3 — email verification page
    await signupAssert.verificationIsVisible();
  });

});

// ─── TC-003 ───────────────────────────────────────────────────────────────────
// No beforeEach — requires two full page loads (register, then attempt duplicate).
test.describe("TC-003 | Duplicate email registration", () => {

  test("is blocked", async ({ signupActions, signupAssert }) => {
    const email = uniqueEmail();

    // First registration — complete full onboarding so the account is created
    await signupActions.goto();
    await signupActions.openPopup();
    await signupActions.fillAndSubmit({ email, password: VALID.password });
    await signupAssert.onboardingIsVisible();
    await signupActions.fillOnboarding(ONBOARDING);
    await signupAssert.verificationIsVisible();

    // Attempt duplicate
    await signupActions.goto();
    await signupActions.openPopup();
    await signupActions.fillAndSubmit({ email, password: "Another@5678!" });
    await signupAssert.errorContains(/already|exist|registered|account/);
  });

});

// ─── TC-004 ───────────────────────────────────────────────────────────────────
test.describe("TC-004 | Popup dismissal", () => {

  test.beforeEach(async ({ signupActions }) => {
    await signupActions.goto();
    await signupActions.openPopup();
  });

  test("closes via X button", async ({ signupActions, signupAssert }) => {
    await signupActions.closeBtn().click();
    await signupAssert.modalIsHidden();
  });

  test("closes via Escape key", async ({ signupActions, signupAssert }) => {
    await signupActions.page.keyboard.press("Escape");
    await signupAssert.modalIsHidden();
  });

  test("closes via overlay click", async ({ signupActions, signupAssert }) => {
    await signupActions.page.mouse.click(10, 10);
    await signupAssert.modalIsHidden();
  });

  test("form resets to blank state on reopen", async ({ signupActions, signupAssert }) => {
    await signupActions.fillForm({ email: "temp@example.com" });
    await signupActions.page.keyboard.press("Escape");
    await signupAssert.modalIsHidden();
    await signupActions.openPopup();
    await signupAssert.emailFieldIsEmpty();
  });

});

// ─── TC-005 ───────────────────────────────────────────────────────────────────
test.describe("TC-005 | Empty form submission", () => {

  test.beforeEach(async ({ signupActions }) => {
    await signupActions.goto();
    await signupActions.openPopup();
  });

  test("submit button is disabled when form is empty", async ({ signupAssert }) => {
    await signupAssert.submitIsDisabled();
  });

});

// ─── TC-006 ───────────────────────────────────────────────────────────────────
test.describe("TC-006 | Invalid email formats", () => {

  test.beforeEach(async ({ signupActions }) => {
    await signupActions.goto();
    await signupActions.openPopup();
  });

  for (const { label, value } of INVALID_EMAILS) {
    test(`keeps submit disabled — ${label}`, async ({ signupActions, signupAssert }) => {
      await signupActions.fillForm({ email: value, password: VALID.password });
      await signupActions.page.keyboard.press("Tab");
      await signupAssert.submitIsDisabled();
    });
  }

  test("valid RFC email (plus-tag + subdomain) enables submit", async ({ signupActions, signupAssert }) => {
    await signupActions.fillForm({
      email:    `qa.valid+tag_${Date.now()}@sub.mailinator.com`,
      password: VALID.password,
    });
    await signupActions.page.keyboard.press("Tab");
    await signupAssert.submitIsEnabled();
  });

});
