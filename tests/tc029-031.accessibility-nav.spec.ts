/**
 * TC-029  Keyboard tab order through the sign-up form is logical
 * TC-030  Freightos logo in nav navigates to the home page
 * TC-031  Footer links all resolve without HTTP errors (no 404 / 5xx)
 */

import { test, expect, request } from "./helpers/fixtures";
import { FOOTER_LINKS } from "./helpers/search.page";

// ─── TC-029 ───────────────────────────────────────────────────────────────────
test.describe("TC-029 | Keyboard tab order", () => {
  test("Tab moves focus from email → password", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.emailField().first().focus();
    await signup.page.keyboard.press("Tab");
    await expect(signup.passwordField().first()).toBeFocused();
  });

  test("Tab moves focus from password → submit button", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.passwordField().first().focus();
    await signup.page.keyboard.press("Tab");
    await expect(signup.submitBtn().first()).toBeFocused();
  });

  test("form fields are reachable by keyboard without a mouse", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await signup.emailField().first().focus();
    await signup.page.keyboard.type("keyboard@mailinator.com");
    await signup.page.keyboard.press("Tab");
    await signup.page.keyboard.type("KeyboardTest@1!");
    await signup.page.keyboard.press("Tab");
    await expect(signup.submitBtn().first()).toBeEnabled();
  });
});

// ─── TC-030 ───────────────────────────────────────────────────────────────────
test.describe("TC-030 | Freightos logo navigation", () => {
  test("logo is visible in the navigation bar", async ({ search }) => {
    await search.goto();
    await expect(search.logoBtn().first()).toBeVisible();
  });

  test("clicking the logo navigates to the home page", async ({ search }) => {
    await search.goto();
    await search.page.evaluate(() => window.history.pushState({}, "", "/some-path"));
    expect(search.page.url()).toContain("/some-path");
    await search.logoBtn().first().click();
    await expect(search.page).toHaveURL(/ship\.freightos\.com\/?$/, { timeout: 10_000 });
  });
});

// ─── TC-031 ───────────────────────────────────────────────────────────────────
test.describe("TC-031 | Footer links", () => {
  test("all footer links are present on the home page", async ({ search }) => {
    await search.goto();
    for (const { name } of FOOTER_LINKS) {
      const link = search.page.locator(`a:has-text("${name}")`).first();
      await expect(link).toBeVisible({ timeout: 3000 });
    }
  });

  test("all footer links resolve without HTTP errors", async () => {
    test.setTimeout(60_000);

    const apiContext = await request.newContext();
    const failures: string[] = [];

    try {
      for (const { name, url } of FOOTER_LINKS) {
        const res = await apiContext.get(url, {
          failOnStatusCode: false,
          timeout:          10_000,
        });
        if (res.status() >= 400) {
          failures.push(`${name} (${url}) → HTTP ${res.status()}`);
        }
      }
    } finally {
      await apiContext.dispose();
    }

    expect(failures, `Broken footer links:\n${failures.join("\n")}`).toHaveLength(0);
  });
});
