import { type Page, expect } from "@playwright/test";

export class LoginActions {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Locators ──────────────────────────────────────────────────────────────────

  modal()          { return this.page.locator(".auth-ui-wrapper-modal"); }

  loginNavBtn()    { return this.page.getByRole("button", { name: "Login" }); }
  emailField()     { return this.page.getByRole("textbox", { name: "Email" }); }
  passwordField()  { return this.page.getByLabel("Password"); }

  submitBtn()      { return this.page.getByRole("button", { name: "Log in" }); }
  closeBtn()       { return this.page.getByRole("button", { name: "Close" }); }
  forgotLink()     { return this.page.getByRole("button", { name: "Forgot password?" }); }
  signUpLink()     { return this.page.getByRole("link", { name: /Sign up|Get started/ }); }

  passwordToggle() { return this.page.locator(".ant-input-suffix"); }
  errorMsg()       { return this.page.locator(".ant-form-explain"); }

  // Forgot-password flow
  resetEmailField() { return this.page.getByRole("textbox", { name: "Email" }); }
  resetSubmitBtn()  { return this.page.getByRole("button", { name: /Reset|Send/ }); }

  // ── Actions ───────────────────────────────────────────────────────────────────

  async goto() {
    await this.page.goto("/", { waitUntil: "domcontentloaded" });
  }

  async openModal() {
    await this.loginNavBtn().click();
    await expect(this.modal()).toBeVisible();
  }

  async fillForm(opts: { email?: string; password?: string }) {
    if (opts.email    !== undefined) await this.emailField().fill(opts.email);
    if (opts.password !== undefined) await this.passwordField().fill(opts.password);
  }

  async fillAndSubmit(opts: { email: string; password: string }) {
    await this.fillForm(opts);
    await this.submitBtn().click();
  }
}
