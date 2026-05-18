import { type Page, expect } from "@playwright/test";

export class SearchActions {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Locators ──────────────────────────────────────────────────────────────────

  logoLink()    { return this.page.getByRole("link", { name: "Freightos" }); }
  searchBtn()   { return this.page.getByRole("button", { name: "Search" }); }

  originHeading() { return this.page.getByRole("heading", { name: "Origin",      level: 5 }); }
  destHeading()   { return this.page.getByRole("heading", { name: "Destination", level: 5 }); }
  loadHeading()   { return this.page.getByRole("heading", { name: "Load",        level: 5 }); }

  originAddressSelect() { return this.page.getByTestId("origin-address-select"); }
  destAddressSelect()   { return this.page.getByTestId("destination-address-select"); }
  originAddressInput()  { return this.originAddressSelect().locator("input"); }
  destAddressInput()    { return this.destAddressSelect().locator("input"); }

  // Ant Design portal dropdown — last-resort CSS hook, no stable alternative
  autocompleteOptions() {
    return this.page
      .locator(".ant-select-dropdown:not(.ant-select-dropdown-hidden)")
      .getByRole("option");
  }

  firstSuggestion()  { return this.autocompleteOptions().first(); }
  panelDoneBtn()     { return this.page.getByTestId("section-footer-done-btn"); }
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
