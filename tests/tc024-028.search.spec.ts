/**
 * TC-024  Search button is disabled until required fields are filled
 * TC-025  Origin field opens an autocomplete dropdown
 * TC-026  Destination field opens an autocomplete dropdown
 * TC-027  Load field opens a type selector
 * TC-028  Completing the search form prompts sign-up or returns results
 */

import { test, expect } from "./helpers/fixtures";

// ─── TC-024 ───────────────────────────────────────────────────────────────────
test.describe("TC-024 | Search button state", () => {
  test("is disabled on page load", async ({ search }) => {
    await search.goto();
    await expect(search.searchBtn().first()).toBeDisabled();
  });
});

// ─── TC-025 ───────────────────────────────────────────────────────────────────
test.describe("TC-025 | Origin field", () => {
  test("clicking opens the origin panel", async ({ search }) => {
    await search.goto();
    await search.clickOrigin();
    await expect(search.originAddressSelect()).toBeVisible({ timeout: 5000 });
  });

  test("typing shows matching suggestions", async ({ search }) => {
    await search.goto();
    await search.clickOrigin();
    await search.fillOrigin("Shanghai");
    await expect(search.autocomplete().first()).toBeVisible({ timeout: 5000 });
    expect(await search.autocomplete().count()).toBeGreaterThan(0);
  });
});

// ─── TC-026 ───────────────────────────────────────────────────────────────────
test.describe("TC-026 | Destination field", () => {
  test("clicking opens the destination panel", async ({ search }) => {
    await search.goto();
    await search.clickDestination();
    await expect(search.destAddressSelect()).toBeVisible({ timeout: 5000 });
  });

  test("typing shows matching suggestions", async ({ search }) => {
    await search.goto();
    await search.clickDestination();
    await search.fillDestination("Los Angeles");
    await expect(search.autocomplete().first()).toBeVisible({ timeout: 5000 });
    expect(await search.autocomplete().count()).toBeGreaterThan(0);
  });
});

// ─── TC-027 ───────────────────────────────────────────────────────────────────
test.describe("TC-027 | Load field", () => {
  test("clicking opens a type-selector", async ({ search }) => {
    await search.goto();
    await search.clickLoad();
    const selector = search.page.locator(
      '[role="dialog"], [role="listbox"], [class*="load"], [class*="cargo"], [class*="shipment-type"]'
    ).first();
    await expect(selector).toBeVisible({ timeout: 5000 });
  });
});

// ─── TC-028 ───────────────────────────────────────────────────────────────────
test.describe("TC-028 | Complete search form", () => {
  test("search button enables after Origin and Destination are selected", async ({ search }) => {
    await search.goto();

    await search.clickOrigin();
    await search.fillOrigin("Shanghai");
    const firstOriginSuggestion = search.autocomplete().first();
    await expect(firstOriginSuggestion).toBeVisible({ timeout: 5000 });
    await firstOriginSuggestion.click();
    await search.originDoneBtn().click();

    await search.clickDestination();
    await search.fillDestination("Los Angeles");
    const firstDestSuggestion = search.autocomplete().first();
    await expect(firstDestSuggestion).toBeVisible({ timeout: 5000 });
    await firstDestSuggestion.click();
    await search.originDoneBtn().click();

    await expect(search.searchBtn().first()).toBeEnabled({ timeout: 5000 });
  });
});
