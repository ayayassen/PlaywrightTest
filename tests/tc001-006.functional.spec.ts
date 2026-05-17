/**
 * TC-001  Successful sign-up — happy path
 * TC-002  Get Started button opens sign-up popup
 * TC-003  Duplicate email registration is blocked
 * TC-004  Popup dismissal (X button / overlay click / Escape key)
 * TC-005  Empty form submission is blocked
 * TC-006  Invalid email formats are rejected
 */

import { test, expect } from "./helpers/fixtures";
import { VALID, uniqueEmail } from "./helpers/test-data";

// ─── TC-002 ───────────────────────────────────────────────────────────────────
test.describe("TC-002 | Get Started button", () => {
  test("opens sign-up popup", async ({ signup }) => {
    await signup.goto();
    await expect(signup.getStartedBtn().first()).toBeVisible();
    await signup.getStartedBtn().first().click();
    await expect(signup.modal()).toBeVisible();
    await expect(signup.emailField()).toBeVisible();
  });
});

// ─── TC-001 ───────────────────────────────────────────────────────────────────
test.describe("TC-001 | Successful sign-up", () => {
  test("happy path", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.fillAndSubmit({ email: uniqueEmail(), password: VALID.password });
    await Promise.race([
      signup.modal().waitFor({ state: "hidden" }),
      signup.page.waitForURL(/dashboard|onboard|verify|home/),
    ]);
  });
});

// ─── TC-003 ───────────────────────────────────────────────────────────────────
test.describe("TC-003 | Duplicate email registration", () => {
  test("is blocked", async ({ signup }) => {
    const email = uniqueEmail();
    await signup.goto();
    await signup.openPopup();
    await signup.fillAndSubmit({ email, password: VALID.password });
    await Promise.race([
      signup.modal().waitFor({ state: "hidden" }).catch(() => null),
      signup.page.waitForURL(/dashboard|onboard|verify|home/).catch(() => null),
    ]);
    await signup.goto();
    await signup.openPopup();
    await signup.fillAndSubmit({ email, password: "Another@5678!" });
    await expect(signup.modal()).toBeVisible();
    const err = await signup.errorText();
    expect(err.toLowerCase()).toMatch(/already|exist|registered|account/);
  });
});

// ─── TC-004 ───────────────────────────────────────────────────────────────────
test.describe("TC-004 | Popup dismissal", () => {
  test("closes via X button", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.closeBtn().click();
    await expect(signup.modal()).toBeHidden();
  });

  test("closes via Escape key", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.page.keyboard.press("Escape");
    await expect(signup.modal()).toBeHidden();
  });

  test("closes via overlay click", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.page.mouse.click(10, 10);
    await expect(signup.modal()).toBeHidden();
  });

  test("form resets to blank state on reopen", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.fillForm({ email: "temp@example.com" });
    await signup.page.keyboard.press("Escape");
    await expect(signup.modal()).toBeHidden();
    await signup.openPopup();
    expect(await signup.emailField().inputValue()).toBe("");
  });
});

// ─── TC-005 ───────────────────────────────────────────────────────────────────
test.describe("TC-005 | Empty form submission", () => {
  test("submit button is disabled when form is empty", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await expect(signup.submitBtn()).toBeDisabled();
  });
});

// ─── TC-006 ───────────────────────────────────────────────────────────────────
const invalidEmails = [
  { label: "no @ symbol",         value: "plainaddress" },
  { label: "no local part",       value: "@missinglocal.com" },
  { label: "no TLD",              value: "user@domain" },
  { label: "double @",            value: "two@@signs.com" },
  { label: "space in local part", value: "space in@email.com" },
];

test.describe("TC-006 | Invalid email formats", () => {
  for (const { label, value } of invalidEmails) {
    test(`keeps submit disabled — ${label}`, async ({ signup }) => {
      await signup.goto();
      await signup.openPopup();
      await signup.fillForm({ email: value, password: VALID.password });
      await signup.page.keyboard.press("Tab");
      await expect(signup.submitBtn()).toBeDisabled();
    });
  }

  test("valid RFC email (plus-tag + subdomain) enables submit", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.fillForm({
      email:    `qa.valid+tag_${Date.now()}@sub.mailinator.com`,
      password: VALID.password,
    });
    await signup.page.keyboard.press("Tab");
    await expect(signup.submitBtn()).toBeEnabled();
  });
});
