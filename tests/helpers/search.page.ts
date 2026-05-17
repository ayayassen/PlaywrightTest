import { type Page } from "@playwright/test";

export const FOOTER_LINKS = [
  { name: "MSA",           url: "https://www.freightos.com/freightos-master-services-agreement" },
  { name: "Terms",         url: "https://www.freightos.com/freightos-buyer-tcs" },
  { name: "SOP",           url: "https://www.freightos.com/standard-operating-procedure/" },
  { name: "Disputes",      url: "https://www.freightos.com/freightos-dispute-policy" },
  { name: "Privacy",       url: "https://www.freightos.com/freightos-privacy-policy" },
  { name: "API Developer", url: "https://www.freightos.com/developers/" },
];

export class SearchPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Locators (getByTestId → getByRole → locator) ────────────────────────────
  logoBtn()             { return this.page.getByRole("img", { name: "Freightos Logo" }); }
  searchBtn()           { return this.page.getByRole("button", { name: /search/i }); }
  originHeading()       { return this.page.getByRole("heading", { name: "Origin",      level: 5 }); }
  destHeading()         { return this.page.getByRole("heading", { name: "Destination", level: 5 }); }
  loadHeading()         { return this.page.getByRole("heading", { name: "Load",        level: 5 }); }

  originTypeSelect()    { return this.page.getByTestId("origin-type"); }
  originCountrySelect() { return this.page.getByTestId("origin-country-select"); }
  originAddressSelect() { return this.page.getByTestId("origin-address-select"); }
  originAddressInput()  { return this.originAddressSelect().locator("input.ant-select-search__field"); }
  originDoneBtn()       { return this.page.getByTestId("section-footer-done-btn"); }

  destAddressSelect()   { return this.page.getByTestId("destination-address-select"); }
  destAddressInput()    { return this.destAddressSelect().locator("input.ant-select-search__field"); }

  autocomplete()        { return this.page.locator(".ant-select-dropdown li[role='option'], .ant-select-dropdown .ant-select-dropdown-menu-item"); }

  // ── Actions ─────────────────────────────────────────────────────────────────
  async goto() {
    await this.page.goto("/", { waitUntil: "domcontentloaded" });
  }

  async clickOrigin()      { await this.originHeading().click(); }
  async clickDestination() { await this.destHeading().click(); }
  async clickLoad()        { await this.loadHeading().click(); }

  async fillOrigin(value: string) {
    await this.originAddressSelect().click();
    await this.originAddressInput().fill(value);
  }

  async fillDestination(value: string) {
    await this.destAddressSelect().click();
    await this.destAddressInput().fill(value);
  }
}
