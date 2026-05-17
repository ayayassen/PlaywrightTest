/**
 * TC-007  Password strength requirements enforced
 * TC-008  Removed — the sign-up form has a single password field; no confirm field exists
 * TC-009  XSS payloads in input fields are sanitised
 * TC-010  Email case insensitivity (duplicate detection ignores casing)
 */

import { test, expect } from "./helpers/fixtures";
import { VALID, uniqueEmail } from "./helpers/test-data";

// ─── TC-007 ───────────────────────────────────────────────────────────────────
const weakPasswords = [
  { label: "too short (< 8 chars)",  value: "Ab1!" },
  { label: "no uppercase",           value: "password1!" },
  { label: "no digit",               value: "Password!" },
  { label: "no special character",   value: "Password1" },
];

test.describe("TC-007 | Password strength requirements", () => {
  for (const { label, value } of weakPasswords) {
    test(`weak password keeps submit disabled — ${label}`, async ({ signup }) => {
      await signup.goto();
      await signup.openPopup();
      await signup.fillForm({ email: uniqueEmail(), password: value });
      await signup.page.keyboard.press("Tab");
      await expect(signup.submitBtn()).toBeDisabled();
    });
  }

  test("strong password enables submit button", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.fillForm({ email: uniqueEmail(), password: VALID.password });
    await signup.page.keyboard.press("Tab");
    await expect(signup.submitBtn()).toBeEnabled();
  });
});

// ─── TC-009 ───────────────────────────────────────────────────────────────────
const xssPayloads = [
  { label: "script tag",  value: "<script>alert('XSS')</script>" },
  { label: "img onerror", value: "<img src=x onerror=alert(1)>" },
];

test.describe("TC-009 | XSS payload sanitisation", () => {
  for (const { label, value } of xssPayloads) {
    test(`XSS payload in email field is sanitised — ${label}`, async ({ signup }) => {
      await signup.goto();
      await signup.openPopup();

      let alertFired = false;
      signup.page.on("dialog", async (dialog) => {
        alertFired = true;
        await dialog.dismiss();
      });

      await signup.fillForm({ email: value, password: VALID.password });
      await signup.page.keyboard.press("Tab");

      expect(alertFired).toBe(false);
      const bodyHTML = await signup.page.content();
      expect(bodyHTML).not.toContain("<script>alert");
      expect(bodyHTML).not.toContain("onerror=alert(1)>");
    });
  }

  test("overly long email (300 chars) is rejected or truncated", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();

    const longEmail = "a".repeat(290) + "@x.com";
    await signup.fillForm({ email: longEmail, password: VALID.password });
    await signup.page.keyboard.press("Tab");

    const actualValue = await signup.emailField().inputValue();
    const btnDisabled = await signup.submitBtn().isDisabled();

    expect(actualValue.length < longEmail.length || btnDisabled).toBe(true);
  });
});

// ─── TC-010 ───────────────────────────────────────────────────────────────────
test.describe("TC-010 | Email case insensitivity", () => {
  test("duplicate email detection is case-insensitive", async ({ signup }) => {
    const baseEmail = `qa.case.${Date.now()}@mailinator.com`;
    const mixedCase = baseEmail.replace("qa", "QA").replace("mailinator", "Mailinator");

    await signup.goto();
    await signup.openPopup();
    await signup.fillAndSubmit({ email: mixedCase, password: VALID.password });
    await Promise.race([
      signup.modal().waitFor({ state: "hidden", timeout: 15_000 }).catch(() => null),
      signup.page.waitForURL(/dashboard|onboard|verify|home/, { timeout: 15_000 }).catch(() => null),
    ]);

    await signup.goto();
    await signup.openPopup();
    await signup.fillAndSubmit({ email: baseEmail, password: "Another@5678!" });

    await expect(signup.modal()).toBeVisible({ timeout: 5000 });
    const err = await signup.errorText();
    expect(err.toLowerCase()).toMatch(/already|exist|registered/);
  });
});
