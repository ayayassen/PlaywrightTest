import { type Page, expect } from "@playwright/test";

export class SignupPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Locators (getByTestId → getByRole → locator) ────────────────────────────
  emailField()     { return this.page.getByRole("textbox", { name: "Sign up with your email" }); }
  passwordField()  { return this.page.getByLabel("Password"); }
  submitBtn()      { return this.page.getByRole("button", { name: "Create your free account" }); }
  closeBtn()       { return this.page.getByRole("button", { name: "Close" }); }
  getStartedBtn()  { return this.page.getByRole("button", { name: "Get started" }); }
  googleBtn()      { return this.page.getByRole("button", { name: /google/i }); }
  linkedInBtn()    { return this.page.getByRole("button", { name: /linkedin/i }); }
  termsLink()      { return this.page.getByRole("link", { name: "terms and conditions" }); }
  logInLink()      { return this.page.locator(".auth-ui-no-account-text").getByRole("link", { name: "Log in" }); }
  modal()          { return this.page.getByRole("dialog").filter({ has: this.page.locator("input[type='password']") }); }
  errorMsg()       { return this.page.getByRole("alert").or(this.page.locator("[aria-live], [class*='error']")); }
  passwordToggle() { return this.page.locator(".ant-input-suffix"); }

  // ── Actions ─────────────────────────────────────────────────────────────────
  async goto() {
    await this.page.goto("/", { waitUntil: "domcontentloaded" });
  }

  async openPopup() {
    await this.getStartedBtn().first().click();
    await expect(this.modal()).toBeVisible();
  }

  async fillForm(opts: { email?: string; password?: string }) {
    if (opts.email    !== undefined) await this.emailField().fill(opts.email);
    if (opts.password !== undefined) await this.passwordField().fill(opts.password);
  }

  async submit() { await this.submitBtn().click(); }

  async fillAndSubmit(opts: Parameters<SignupPage["fillForm"]>[0]) {
    await this.fillForm(opts);
    await this.submit();
  }

  async errorText(): Promise<string> {
    const el = this.errorMsg().first();
    await expect(el).toBeVisible();
    return (await el.textContent()) ?? "";
  }

  async isModalVisible(): Promise<boolean> {
    return this.modal().first().isVisible();
  }
}
