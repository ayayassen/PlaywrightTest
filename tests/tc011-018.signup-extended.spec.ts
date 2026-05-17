/**
 * TC-011  Password visibility toggle
 * TC-012  Submit button disabled with partial input (one field missing)
 * TC-013  LinkedIn OAuth button presence and behaviour
 * TC-017  Terms and conditions link opens correct URL
 * TC-018  "Have an account? Log in" link switches to login form
 */

import { test, expect } from "./helpers/fixtures";
import { VALID, uniqueEmail } from "./helpers/test-data";

// ─── TC-011 ───────────────────────────────────────────────────────────────────
test.describe("TC-011 | Password visibility toggle", () => {
  test("password field is hidden by default", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await expect(signup.passwordField()).toHaveAttribute("type", "password");
  });

  test("toggle reveals then hides the password", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.fillForm({ password: VALID.password });
    await signup.passwordToggle().click();
    await expect(signup.passwordField()).toHaveAttribute("type", "text");
    await signup.passwordToggle().click();
    await expect(signup.passwordField()).toHaveAttribute("type", "password");
  });
});

// ─── TC-012 ───────────────────────────────────────────────────────────────────
test.describe("TC-012 | Submit disabled with partial input", () => {
  test("stays disabled with only email filled", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.fillForm({ email: uniqueEmail() });
    await signup.page.keyboard.press("Tab");
    await expect(signup.submitBtn()).toBeDisabled();
  });

  test("stays disabled with only password filled", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.fillForm({ password: VALID.password });
    await signup.page.keyboard.press("Tab");
    await expect(signup.submitBtn()).toBeDisabled();
  });

  test("enables when both valid email and password are provided", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.fillForm({ email: uniqueEmail(), password: VALID.password });
    await signup.page.keyboard.press("Tab");
    await expect(signup.submitBtn()).toBeEnabled();
  });
});

// ─── TC-013 ───────────────────────────────────────────────────────────────────
test.describe("TC-013 | LinkedIn OAuth", () => {
  test("LinkedIn button is present in sign-up popup", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await expect(signup.linkedInBtn()).toBeVisible({ timeout: 3000 });
  });

  test("clicking LinkedIn button opens a new popup/tab", async ({ signup, context }) => {
    await signup.goto();
    await signup.openPopup();

    if (!(await signup.linkedInBtn().isVisible())) {
      test.skip(true, "LinkedIn OAuth button not found — skipping");
      return;
    }

    let popup: import("@playwright/test").Page | null = null;
    try {
      [popup] = await Promise.all([
        context.waitForEvent("page", { timeout: 10_000 }),
        signup.linkedInBtn().click(),
      ]);
      await popup.waitForLoadState("domcontentloaded", { timeout: 10_000 });
      expect(popup.url()).toMatch(/linkedin\.com/);
    } finally {
      if (popup && !popup.isClosed()) await popup.close();
    }
  });
});

// ─── TC-017 ───────────────────────────────────────────────────────────────────
test.describe("TC-017 | Terms and conditions", () => {
  test("link is present in sign-up popup", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await expect(signup.termsLink()).toBeVisible();
  });

  test("link opens correct Freightos URL", async ({ signup, context }) => {
    await signup.goto();
    await signup.openPopup();

    let newPage: import("@playwright/test").Page | null = null;
    try {
      [newPage] = await Promise.all([
        context.waitForEvent("page", { timeout: 10_000 }),
        signup.termsLink().click(),
      ]);
      await newPage.waitForLoadState("domcontentloaded", { timeout: 10_000 });
      expect(newPage.url()).toContain("freightos-buyer-tcs");
    } finally {
      if (newPage && !newPage.isClosed()) await newPage.close();
    }
  });
});

// ─── TC-018 ───────────────────────────────────────────────────────────────────
test.describe("TC-018 | Log in link", () => {
  test("'Log in' link is visible inside the sign-up popup", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await expect(signup.logInLink()).toBeVisible();
  });

  test("clicking 'Log in' switches the modal to the login form", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.logInLink().click();
    await expect(signup.submitBtn()).not.toBeVisible({ timeout: 5000 });
    const loginIndicator = signup.page.locator(
      'button:has-text("Log in"), button:has-text("Sign in"), h2:has-text("Log"), h2:has-text("Welcome back")'
    );
    await expect(loginIndicator.first()).toBeVisible({ timeout: 5000 });
  });
});
