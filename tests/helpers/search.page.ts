import { type Page, expect } from "@playwright/test";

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

  // ── Locators ──────────────────────────────────────────────────────────────────

  // Logo wraps an <img> inside an <a> — target the link, not the image itself.
  // Clicking an <img> directly is unreliable if the hit-area belongs to the parent.
  logoLink() {
    return this.page.getByRole("link", { name: /freightos/i });
  }

  searchBtn() { return this.page.getByRole("button", { name: /^search$/i }); }

  // Section headings open the corresponding panel when clicked.
  originHeading() { return this.page.getByRole("heading", { name: "Origin",      level: 5 }); }
  destHeading()   { return this.page.getByRole("heading", { name: "Destination", level: 5 }); }
  loadHeading()   { return this.page.getByRole("heading", { name: "Load",        level: 5 }); }

  // Address selects — identified by data-testid so they survive class renames.
  originAddressSelect() { return this.page.getByTestId("origin-address-select"); }
  destAddressSelect()   { return this.page.getByTestId("destination-address-select"); }

  // The text input rendered inside each Ant Design Select component.
  originAddressInput() { return this.originAddressSelect().locator("input.ant-select-search__field"); }
  destAddressInput()   { return this.destAddressSelect().locator("input.ant-select-search__field"); }

  // Ant Design renders the dropdown as a <body>-level portal, not inside the
  // select element — so we must query from this.page.
  // :not(.ant-select-dropdown-hidden) filters out the invisible cached dropdown
  // that Ant keeps in the DOM after it closes, preventing false matches.
  autocompleteOptions() {
    return this.page
      .locator(".ant-select-dropdown:not(.ant-select-dropdown-hidden)")
      .getByRole("option");
  }

  firstSuggestion() { return this.autocompleteOptions().first(); }

  // Both the origin and destination panels share the same done-button test-id.
  // Named "panel" rather than "origin" to reflect that it closes whichever panel is open.
  panelDoneBtn() { return this.page.getByTestId("section-footer-done-btn"); }

  // Load panel selector — getByTestId first, role fallback if test-id is absent.
  loadTypeSelector() {
    return this.page
      .getByTestId("load-type-selector")
      .or(this.page.getByRole("listbox"));
  }

  // ── Low-level actions ────────────────────────────────────────────────────────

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

  // ── High-level actions ───────────────────────────────────────────────────────

  // Combines the full 5-step flow: expand section → type → wait for dropdown
  // → pick first suggestion → confirm with Done.
  // Tests call one line instead of managing this sequence themselves.
  async selectOrigin(value: string) {
    await this.clickOrigin();
    await this.fillOrigin(value);
    await expect(this.firstSuggestion()).toBeVisible();
    await this.firstSuggestion().click();
    await this.panelDoneBtn().click();
  }

  async selectDestination(value: string) {
    await this.clickDestination();
    await this.fillDestination(value);
    await expect(this.firstSuggestion()).toBeVisible();
    await this.firstSuggestion().click();
    await this.panelDoneBtn().click();
  }
}
