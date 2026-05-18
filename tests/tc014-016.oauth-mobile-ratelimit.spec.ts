/**
 * TC-014  Social / OAuth sign-up — Google
 * TC-015  Responsive layout — mobile viewport (375 px)
 * TC-016  Rate limiting on rapid repeated sign-up submissions
 */

import { test, expect, request } from "../fixtures/fixtures";
import { VALID, uniqueEmail } from "../test-data/test-data";

// ─── TC-014 ───────────────────────────────────────────────────────────────────
test.describe("TC-014 | Google OAuth", () => {

  test.beforeEach(async ({ signupActions }) => {
    await signupActions.goto();
    await signupActions.openPopup();
  });

  test("Google button is present in sign-up popup", async ({ signupAssert }) => {
    await signupAssert.googleBtnIsVisible();
  });

  test("clicking Google button navigates to Google OAuth", async ({ signupActions, signupAssert }) => {
    test.skip(!(await signupActions.googleBtn().isVisible()), "Google button not found");
    await signupActions.googleBtn().click();
    await signupAssert.pageUrlMatches(/google\.com|accounts\.google/);
  });

  test("navigating back from Google OAuth returns to the sign-up page", async ({ signupActions, signupAssert }) => {
    test.skip(!(await signupActions.googleBtn().isVisible()), "Google button not found");
    await signupActions.googleBtn().click();
    await signupAssert.pageUrlMatches(/google\.com|accounts\.google/);
    await signupActions.page.goBack();
    await signupAssert.modalIsVisible();
  });

});

// ─── TC-015 ───────────────────────────────────────────────────────────────────
// Viewport is set before goto() so the initial layout is already at 375 px.
test.describe("TC-015 | Mobile viewport (375 px)", () => {

  test.beforeEach(async ({ signupActions }) => {
    await signupActions.page.setViewportSize({ width: 375, height: 812 });
    await signupActions.goto();
    await signupActions.openPopup();
  });

  test("sign-up popup fits within the 375 px viewport", async ({ signupAssert }) => {
    await signupAssert.modalFitsViewport(380);
  });

  test("form fields are full-width on mobile (> 300 px wide)", async ({ signupAssert }) => {
    await signupAssert.fieldsAreFullWidth(300);
  });

  test("submit button meets 44 px minimum tap target", async ({ signupAssert }) => {
    await signupAssert.submitMeetsTapTarget(44);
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

  test("UI shows a friendly message after too many attempts", async ({ signupActions }) => {
    test.setTimeout(90_000);

    let rateLimited = false;

    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        await signupActions.goto();
        await signupActions.openPopup();
        await signupActions.fillAndSubmit({ email: uniqueEmail(), password: VALID.password });

        const errors = signupActions.errorMsg();
        const count  = await errors.count();
        for (let i = 0; i < count; i++) {
          const txt = (await errors.nth(i).textContent()) ?? "";
          if (/too many|rate.?limit|try again|wait/i.test(txt)) {
            rateLimited = true;
            break;
          }
        }

        if (rateLimited) break;
        if (await signupActions.modal().isVisible()) await signupActions.page.keyboard.press("Escape");
      } catch {
        await signupActions.goto();
      }
    }

    expect(rateLimited).toBe(true);
  });

});
