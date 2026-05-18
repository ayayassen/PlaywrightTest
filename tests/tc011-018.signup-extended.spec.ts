/**
 * TC-011  Password visibility toggle
 * TC-012  Submit button disabled with partial input (one field missing)
 * TC-013  LinkedIn OAuth button presence and behaviour
 * TC-017  Terms and conditions link opens correct URL
 * TC-018  "Have an account? Log in" link switches to login form
 */

import { test, expect } from "../fixtures/fixtures";
import { VALID, uniqueEmail } from "../test-data/test-data";

// ─── TC-011 ───────────────────────────────────────────────────────────────────
test.describe("TC-011 | Password visibility toggle", () => {

  test.beforeEach(async ({ signupActions }) => {
    await signupActions.goto();
    await signupActions.openPopup();
  });

  test("password field is hidden by default", async ({ signupAssert }) => {
    await signupAssert.passwordTypeIsPassword();
  });

  test("toggle reveals then hides the password", async ({ signupActions, signupAssert }) => {
    await signupActions.fillForm({ password: VALID.password });
    await signupActions.passwordToggle().click();
    await signupAssert.passwordTypeIsText();
    await signupActions.passwordToggle().click();
    await signupAssert.passwordTypeIsPassword();
  });

});

// ─── TC-012 ───────────────────────────────────────────────────────────────────
test.describe("TC-012 | Submit disabled with partial input", () => {

  test.beforeEach(async ({ signupActions }) => {
    await signupActions.goto();
    await signupActions.openPopup();
  });

  test("stays disabled with only email filled", async ({ signupActions, signupAssert }) => {
    await signupActions.fillForm({ email: uniqueEmail() });
    await signupActions.page.keyboard.press("Tab");
    await signupAssert.submitIsDisabled();
  });

  test("stays disabled with only password filled", async ({ signupActions, signupAssert }) => {
    await signupActions.fillForm({ password: VALID.password });
    await signupActions.page.keyboard.press("Tab");
    await signupAssert.submitIsDisabled();
  });

  test("enables when both valid email and password are provided", async ({ signupActions, signupAssert }) => {
    await signupActions.fillForm({ email: uniqueEmail(), password: VALID.password });
    await signupActions.page.keyboard.press("Tab");
    await signupAssert.submitIsEnabled();
  });

});

// ─── TC-013 ───────────────────────────────────────────────────────────────────
test.describe("TC-013 | LinkedIn OAuth", () => {

  test.beforeEach(async ({ signupActions }) => {
    await signupActions.goto();
    await signupActions.openPopup();
  });

  test("LinkedIn button is present in sign-up popup", async ({ signupAssert }) => {
    await signupAssert.linkedInBtnIsVisible();
  });

  test("clicking LinkedIn button navigates to LinkedIn OAuth", async ({ signupActions, signupAssert }) => {
    test.skip(!(await signupActions.linkedInBtn().isVisible()), "LinkedIn button not found");
    await signupActions.linkedInBtn().click();
    await signupAssert.pageUrlMatches(/linkedin\.com/);
  });

});

// ─── TC-017 ───────────────────────────────────────────────────────────────────
test.describe("TC-017 | Terms and conditions", () => {

  test.beforeEach(async ({ signupActions }) => {
    await signupActions.goto();
    await signupActions.openPopup();
  });

  test("link is present in sign-up popup", async ({ signupAssert }) => {
    await signupAssert.termsLinkIsVisible();
  });

  test("link opens correct Freightos URL in a new tab", async ({ signupActions, context }) => {
    const [newTab] = await Promise.all([
      context.waitForEvent("page"),
      signupActions.termsLink().click(),
    ]);
    await expect(newTab).toHaveURL(/freightos-buyer-tcs/);
    await newTab.close();
  });

});

// ─── TC-018 ───────────────────────────────────────────────────────────────────
test.describe("TC-018 | Log in link", () => {

  test.beforeEach(async ({ signupActions }) => {
    await signupActions.goto();
    await signupActions.openPopup();
  });

  test("Log in link is visible inside the sign-up popup", async ({ signupAssert }) => {
    await signupAssert.logInLinkIsVisible();
  });

  test("clicking Log in switches the modal to the login form", async ({ signupActions, signupAssert }) => {
    await signupActions.logInLink().click();
    await signupAssert.submitIsHidden();
    await signupAssert.loginFormSubmitIsVisible();
  });

});
