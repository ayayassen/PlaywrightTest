/**
 * TC-019  Login modal — opens, shows all elements, can be dismissed
 * TC-020  Successful login — happy path
 * TC-021  Invalid credentials — error shown, modal stays open
 * TC-022  Form validation — empty/partial input, password visibility
 * TC-023  Forgot password — link navigates to reset flow
 *
 * TC-020 requires TEST_USER_EMAIL and TEST_USER_PASSWORD environment variables.
 */

import { test, expect } from "../fixtures/fixtures";
import { VALID, LOGIN_USER } from "../test-data/test-data";

// ─── TC-019 | Login modal ──────────────────────────────────────────────────────
test.describe("TC-019 | Login modal", () => {

  test.beforeEach(async ({ loginActions }) => {
    await loginActions.goto();
    await loginActions.openModal();
  });

  test("opens when the Login nav button is clicked", async ({ loginAssert }) => {
    await loginAssert.modalIsVisible();
  });

  test("contains all required form elements", async ({ loginAssert }) => {
    await loginAssert.emailFieldIsVisible();
    await loginAssert.passwordFieldIsVisible();
    await loginAssert.submitIsVisible();
    await loginAssert.forgotLinkIsVisible();
    await loginAssert.signUpLinkIsVisible();
  });

  test("closes via Escape key", async ({ loginActions, loginAssert }) => {
    await loginActions.page.keyboard.press("Escape");
    await loginAssert.modalIsHidden();
  });

  test("closes via X button", async ({ loginActions, loginAssert }) => {
    await loginActions.closeBtn().click();
    await loginAssert.modalIsHidden();
  });

});

// ─── TC-020 | Successful login ────────────────────────────────────────────────
test.describe("TC-020 | Successful login", () => {

  test("valid credentials redirect away from the home page", async ({ loginActions, loginAssert }) => {
    test.skip(!process.env.TEST_USER_EMAIL, "TEST_USER_EMAIL not set — skipping positive login test");

    await loginActions.goto();
    await loginActions.openModal();
    await loginActions.fillAndSubmit(LOGIN_USER);
    await loginAssert.redirectedAfterLogin();
  });

});

// ─── TC-021 | Invalid credentials ────────────────────────────────────────────
test.describe("TC-021 | Invalid credentials", () => {

  test.beforeEach(async ({ loginActions }) => {
    await loginActions.goto();
    await loginActions.openModal();
  });

  test("wrong password shows an error message", async ({ loginActions, loginAssert }) => {
    await loginActions.fillAndSubmit({ email: "nonexistent@mailinator.com", password: "WrongPass@999!" });
    await loginAssert.errorContains(/invalid|incorrect|wrong|not found|no account/);
  });

  test("modal stays open after a failed login attempt", async ({ loginActions, loginAssert }) => {
    await loginActions.fillAndSubmit({ email: "nonexistent@mailinator.com", password: "WrongPass@999!" });
    await loginAssert.modalIsVisible();
  });

  test("invalid email format keeps submit disabled", async ({ loginActions, loginAssert }) => {
    await loginActions.fillForm({ email: "not-an-email", password: VALID.password });
    await loginActions.page.keyboard.press("Tab");
    await loginAssert.submitIsDisabled();
  });

  test("SQL injection in email field does not crash the page", async ({ loginActions, loginAssert }) => {
    let alertFired = false;
    loginActions.page.on("dialog", async (dialog) => {
      alertFired = true;
      await dialog.dismiss();
    });

    await loginActions.fillAndSubmit({ email: "' OR '1'='1'; --", password: VALID.password });

    expect(alertFired).toBe(false);
    await loginAssert.modalIsVisible();
  });

});

// ─── TC-022 | Form validation ─────────────────────────────────────────────────
test.describe("TC-022 | Form validation", () => {

  test.beforeEach(async ({ loginActions }) => {
    await loginActions.goto();
    await loginActions.openModal();
  });

  test("submit is disabled when the form is empty", async ({ loginAssert }) => {
    await loginAssert.submitIsDisabled();
  });

  test("submit stays disabled with only email filled", async ({ loginActions, loginAssert }) => {
    await loginActions.fillForm({ email: "valid@mailinator.com" });
    await loginActions.page.keyboard.press("Tab");
    await loginAssert.submitIsDisabled();
  });

  test("password field is hidden by default", async ({ loginAssert }) => {
    await loginAssert.passwordTypeIsPassword();
  });

  test("password toggle reveals then hides the password", async ({ loginActions, loginAssert }) => {
    await loginActions.fillForm({ password: VALID.password });
    await loginActions.passwordToggle().click();
    await loginAssert.passwordTypeIsText();
    await loginActions.passwordToggle().click();
    await loginAssert.passwordTypeIsPassword();
  });

});

// ─── TC-023 | Forgot password ─────────────────────────────────────────────────
test.describe("TC-023 | Forgot password", () => {

  test.beforeEach(async ({ loginActions }) => {
    await loginActions.goto();
    await loginActions.openModal();
  });

  test("link is visible inside the login modal", async ({ loginAssert }) => {
    await loginAssert.forgotLinkIsVisible();
  });

  test("clicking the link opens the password reset flow", async ({ loginActions, loginAssert }) => {
    await loginActions.forgotLink().click();
    await loginAssert.resetEmailIsVisible();
  });

  test("reset flow shows a submit button", async ({ loginActions, loginAssert }) => {
    await loginActions.forgotLink().click();
    await loginAssert.resetSubmitIsVisible();
  });

});
