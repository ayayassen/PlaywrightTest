/**
 * TC-019  Login modal opens from the nav "Login" button
 * TC-020  Login form contains all expected elements
 * TC-021  Invalid credentials show an error message
 * TC-022  Empty login form is blocked (submit disabled or error shown)
 * TC-023  "Forgot password" link is present and navigates to reset flow
 */

import { test, expect } from "./helpers/fixtures";

// ─── TC-019 ───────────────────────────────────────────────────────────────────
test.describe("TC-019 | Login modal", () => {
  test("opens when nav Login button is clicked", async ({ login }) => {
    await login.goto();
    await login.openModal();
    await expect(login.modal().first()).toBeVisible();
  });
});

// ─── TC-020 ───────────────────────────────────────────────────────────────────
test.describe("TC-020 | Login form elements", () => {
  test("contains email field, password field, and submit button", async ({ login }) => {
    await login.goto();
    await login.openModal();
    await expect(login.emailField().first()).toBeVisible();
    await expect(login.passwordField().first()).toBeVisible();
    await expect(login.submitBtn().first()).toBeVisible();
  });

  test("modal can be dismissed with Escape key", async ({ login }) => {
    await login.goto();
    await login.openModal();
    await login.page.keyboard.press("Escape");
    await expect(login.modal()).toBeHidden({ timeout: 3000 });
  });
});

// ─── TC-021 ───────────────────────────────────────────────────────────────────
test.describe("TC-021 | Invalid credentials", () => {
  test("show an error message", async ({ login }) => {
    await login.goto();
    await login.openModal();
    await login.fillAndSubmit({ email: "nonexistent@mailinator.com", password: "WrongPass@999!" });
    const err = await login.errorText();
    expect(err.toLowerCase()).toMatch(/invalid|incorrect|wrong|not found|no account/);
  });

  test("modal stays open after failed credentials", async ({ login }) => {
    await login.goto();
    await login.openModal();
    await login.fillAndSubmit({ email: "nonexistent@mailinator.com", password: "WrongPass@999!" });
    await expect(login.modal().first()).toBeVisible({ timeout: 5000 });
  });
});

// ─── TC-022 ───────────────────────────────────────────────────────────────────
test.describe("TC-022 | Empty login form", () => {
  test("submit is disabled or blocked when form is empty", async ({ login }) => {
    await login.goto();
    await login.openModal();

    const submitBtn = login.submitBtn().first();
    const isDisabled = await submitBtn.isDisabled();

    if (isDisabled) {
      await expect(submitBtn).toBeDisabled();
    } else {
      await submitBtn.click();
      await expect(login.modal().first()).toBeVisible();
      await expect(login.errorMsg().first()).toBeVisible({ timeout: 3000 });
    }
  });

  test("submit stays disabled or blocked with only email filled", async ({ login }) => {
    await login.goto();
    await login.openModal();
    await login.emailField().fill("test@mailinator.com");
    await login.page.keyboard.press("Tab");

    const submitBtn = login.submitBtn().first();
    const isDisabled = await submitBtn.isDisabled();

    if (isDisabled) {
      await expect(submitBtn).toBeDisabled();
    } else {
      await submitBtn.click();
      await expect(login.modal().first()).toBeVisible();
    }
  });
});

// ─── TC-023 ───────────────────────────────────────────────────────────────────
test.describe("TC-023 | Forgot password", () => {
  test("link is visible in login modal", async ({ login }) => {
    await login.goto();
    await login.openModal();
    await expect(login.forgotLink()).toBeVisible({ timeout: 3000 });
  });

  test("link navigates to reset flow", async ({ login }) => {
    await login.goto();
    await login.openModal();
    await login.forgotLink().click();
    const resetIndicator = login.page.locator(
      'input[placeholder*="email" i], h2:has-text("Reset"), h2:has-text("Forgot"), button:has-text("Reset"), button:has-text("Send")',
    );
    await expect(resetIndicator.first()).toBeVisible({ timeout: 5000 });
  });
});
