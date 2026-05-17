/**
 * TC-014  Social / OAuth sign-up — Google
 * TC-015  Responsive layout — mobile viewport (375 px)
 * TC-016  Rate limiting on rapid repeated sign-up submissions
 */

import { test, expect, request } from "./helpers/fixtures";
import { VALID, uniqueEmail } from "./helpers/test-data";

// ─── TC-014 ───────────────────────────────────────────────────────────────────
test.describe("TC-014 | Google OAuth", () => {
  test("Google button is present in sign-up popup", async ({ signup }) => {
    await signup.goto();
    await signup.openPopup();
    await expect(signup.googleBtn()).toBeVisible({ timeout: 3000 });
  });

  test("clicking Google button opens a new popup/tab", async ({ signup, context }) => {
    await signup.goto();
    await signup.openPopup();

    if (!(await signup.googleBtn().isVisible())) {
      test.skip(true, "Google OAuth button not found — skipping");
      return;
    }

    let popup: import("@playwright/test").Page | null = null;
    try {
      [popup] = await Promise.all([
        context.waitForEvent("page", { timeout: 10_000 }),
        signup.googleBtn().click(),
      ]);
      await popup.waitForLoadState("domcontentloaded", { timeout: 10_000 });
      expect(popup.url()).toMatch(/google\.com|accounts\.google/);
    } finally {
      if (popup && !popup.isClosed()) await popup.close();
    }
  });

  test("cancelling OAuth popup returns to sign-up form without error", async ({ signup, context }) => {
    await signup.goto();
    await signup.openPopup();

    if (!(await signup.googleBtn().isVisible())) {
      test.skip(true, "Google OAuth button not found — skipping");
      return;
    }

    let popup: import("@playwright/test").Page | null = null;
    try {
      [popup] = await Promise.all([
        context.waitForEvent("page", { timeout: 10_000 }),
        signup.googleBtn().click(),
      ]);
      await popup.waitForLoadState("domcontentloaded", { timeout: 10_000 }).catch(() => null);
    } finally {
      if (popup && !popup.isClosed()) await popup.close();
    }

    await expect(signup.modal()).toBeVisible({ timeout: 5000 });
  });
});

// ─── TC-015 ───────────────────────────────────────────────────────────────────
test.describe("TC-015 | Mobile viewport (375 px)", () => {
  test("sign-up popup is visible and usable at 375 px viewport", async ({ signup }) => {
    await signup.page.setViewportSize({ width: 375, height: 667 });
    await signup.goto();
    await signup.openPopup();
    await expect(signup.modal()).toBeVisible();
    const modalBox = await signup.modal().boundingBox();
    expect(modalBox).not.toBeNull();
    expect(modalBox!.x + modalBox!.width).toBeLessThanOrEqual(375 + 5);
  });

  test("all form fields are full-width on mobile (> 300 px wide)", async ({ signup }) => {
    await signup.page.setViewportSize({ width: 375, height: 667 });
    await signup.goto();
    await signup.openPopup();
    for (const field of [signup.emailField(), signup.passwordField()]) {
      if (await field.isVisible()) {
        const box = await field.boundingBox();
        expect(box!.width).toBeGreaterThan(300);
      }
    }
  });

  test("submit button meets 44px minimum tap target on mobile", async ({ signup }) => {
    await signup.page.setViewportSize({ width: 375, height: 667 });
    await signup.goto();
    await signup.openPopup();
    const box = await signup.submitBtn().boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });
});

// ─── TC-016 ───────────────────────────────────────────────────────────────────
test.describe("TC-016 | Rate limiting", () => {
  test("rapid sign-up attempts trigger rate limiting (HTTP 429)", async () => {
    test.setTimeout(90_000);

    const apiContext = await request.newContext({ baseURL: "https://ship.freightos.com" });
    const responses: number[] = [];

    try {
      for (let i = 0; i < 12; i++) {
        const res = await apiContext.post("/api/register", {
          data:             { email: uniqueEmail(), password: VALID.password },
          headers:          { "Content-Type": "application/json" },
          failOnStatusCode: false,
          timeout:          10_000,
        });
        responses.push(res.status());
        if (res.status() === 429) break;
      }
    } finally {
      await apiContext.dispose();
    }

    expect(responses).toContain(429);
  });

  test("UI shows friendly rate-limit message after threshold", async ({ signup }) => {
    test.setTimeout(90_000);

    let rateLimited = false;

    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        await signup.goto();
        await signup.openPopup();
        await signup.fillAndSubmit({ email: uniqueEmail(), password: VALID.password });

        const errors = signup.errorMsg();
        const count = await errors.count();
        for (let i = 0; i < count; i++) {
          const txt = (await errors.nth(i).textContent()) ?? "";
          if (/too many|rate.?limit|try again|wait/i.test(txt)) {
            rateLimited = true;
            break;
          }
        }

        if (rateLimited) break;

        if (await signup.modal().isVisible()) {
          await signup.page.keyboard.press("Escape");
        }
      } catch {
        await signup.goto();
      }
    }

    expect(rateLimited).toBe(true);
  });
});
