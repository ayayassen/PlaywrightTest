import { type Page, expect } from "@playwright/test";

export class SearchPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Locators ──────────────────────────────────────────────────────────────────

  // Logo wraps an <img> inside an <a> — target the link role
  logoLink()    { return this.page.getByRole("link", { name: "Freightos" }); }

  searchBtn()   { return this.page.getByRole("button", { name: "Search" }); }

  // Section headings open the corresponding panel when clicked
  originHeading() { return this.page.getByRole("heading", { name: "Origin",      level: 5 }); }
  destHeading()   { return this.page.getByRole("heading", { name: "Destination", level: 5 }); }
  loadHeading()   { return this.page.getByRole("heading", { name: "Load",        level: 5 }); }

  // Address selects — data-testid survives CSS refactors
  originAddressSelect() { return this.page.getByTestId("origin-address-select"); }
  destAddressSelect()   { return this.page.getByTestId("destination-address-select"); }

  // Text input inside each Ant Design Select — scoped to parent, class-free
  originAddressInput() { return this.originAddressSelect().locator("input"); }
  destAddressInput()   { return this.destAddressSelect().locator("input"); }

  // Ant Design renders the dropdown as a <body>-level portal.
  // :not(.ant-select-dropdown-hidden) filters the cached invisible dropdown
  // that Ant keeps in the DOM after it closes — last-resort CSS hook.
  autocompleteOptions() {
    return this.page
      .locator(".ant-select-dropdown:not(.ant-select-dropdown-hidden)")
      .getByRole("option");
  }

  firstSuggestion() { return this.autocompleteOptions().first(); }

  // Both origin and destination panels share the same done-button test-id
  panelDoneBtn() { return this.page.getByTestId("section-footer-done-btn"); }

  loadTypeSelector() { return this.page.getByTestId("load-type-selector"); }

  // ── Actions ───────────────────────────────────────────────────────────────────

  async goto() {
    await this.page.goto("/", { waitUntil: "domcontentloaded" });
  }

  async selectOrigin(value: string) {
    await this.originHeading().click();
    await this.originAddressSelect().click();
    await this.originAddressInput().fill(value);
    await expect(this.firstSuggestion()).toBeVisible();
    await this.firstSuggestion().click();
    await this.panelDoneBtn().click();
  }

  async selectDestination(value: string) {
    await this.destHeading().click();
    await this.destAddressSelect().click();
    await this.destAddressInput().fill(value);
    await expect(this.firstSuggestion()).toBeVisible();
    await this.firstSuggestion().click();
    await this.panelDoneBtn().click();
  }
}
