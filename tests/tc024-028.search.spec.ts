/**
 * TC-024  Search button is disabled until required fields are filled
 * TC-025  Origin field autocomplete behaviour
 * TC-026  Destination field autocomplete behaviour
 * TC-027  Load field opens a type selector
 * TC-028  Completing the form enables search and triggers navigation
 */

import { test, expect } from "./helpers/fixtures";

// ─── TC-024 | Search button state ─────────────────────────────────────────────
test.describe("TC-024 | Search button state", () => {
  test.beforeEach(async ({ search }) => {
    await search.goto();
  });

  test("is disabled on page load before any input", async ({ search }) => {
    await expect(search.searchBtn()).toBeDisabled();
  });

  test("stays disabled when only origin is filled", async ({ search }) => {
    await search.selectOrigin("Shanghai");
    // One field is not enough — destination is still required.
    await expect(search.searchBtn()).toBeDisabled();
  });

  test("stays disabled when only destination is filled", async ({ search }) => {
    await search.selectDestination("Los Angeles");
    await expect(search.searchBtn()).toBeDisabled();
  });
});

// ─── TC-025 | Origin field ────────────────────────────────────────────────────
test.describe("TC-025 | Origin field", () => {
  test.beforeEach(async ({ search }) => {
    await search.goto();
    // Open the origin panel once for every test in this group.
    await search.clickOrigin();
  });

  test("clicking origin heading opens the address panel", async ({ search }) => {
    await expect(search.originAddressSelect()).toBeVisible();
  });

  test("typing a city name shows matching suggestions", async ({ search }) => {
    await search.fillOrigin("Shanghai");
    await expect(search.firstSuggestion()).toBeVisible();
    expect(await search.autocompleteOptions().count()).toBeGreaterThan(0);
  });

  test("typing gibberish shows no suggestions", async ({ search }) => {
    await search.fillOrigin("zzzzzzzzzzz999");
    // Either the dropdown never appears or it shows zero option elements.
    // toHaveCount(0) retries until the global expect.timeout, giving the API
    // time to respond before we declare no results.
    await expect(search.autocompleteOptions()).toHaveCount(0);
  });
});

// ─── TC-026 | Destination field ───────────────────────────────────────────────
test.describe("TC-026 | Destination field", () => {
  test.beforeEach(async ({ search }) => {
    await search.goto();
    await search.clickDestination();
  });

  test("clicking destination heading opens the address panel", async ({ search }) => {
    await expect(search.destAddressSelect()).toBeVisible();
  });

  test("typing a city name shows matching suggestions", async ({ search }) => {
    await search.fillDestination("Los Angeles");
    await expect(search.firstSuggestion()).toBeVisible();
    expect(await search.autocompleteOptions().count()).toBeGreaterThan(0);
  });

  test("typing gibberish shows no suggestions", async ({ search }) => {
    await search.fillDestination("zzzzzzzzzzz999");
    await expect(search.autocompleteOptions()).toHaveCount(0);
  });
});

// ─── TC-027 | Load field ──────────────────────────────────────────────────────
test.describe("TC-027 | Load field", () => {
  test.beforeEach(async ({ search }) => {
    await search.goto();
  });

  test("clicking load heading opens the type selector", async ({ search }) => {
    await search.clickLoad();
    // Locator is in the POM — no raw CSS strings in the spec file.
    await expect(search.loadTypeSelector()).toBeVisible();
  });
});

// ─── TC-028 | Complete search form ───────────────────────────────────────────
test.describe("TC-028 | Complete search form", () => {
  test.beforeEach(async ({ search }) => {
    await search.goto();
  });

  test("search button enables after both origin and destination are selected", async ({ search }) => {
    await search.selectOrigin("Shanghai");
    await search.selectDestination("Los Angeles");
    await expect(search.searchBtn()).toBeEnabled();
  });

  test("clicking search navigates or shows a sign-up prompt", async ({ search }) => {
    await search.selectOrigin("Shanghai");
    await search.selectDestination("Los Angeles");
    await search.searchBtn().click();

    // The app redirects logged-out users to sign-up/login, or shows results
    // for logged-in users — both are valid outcomes of a successful search.
    await expect(search.page).toHaveURL(/results|search|onboard|login|signup/);
  });
});
