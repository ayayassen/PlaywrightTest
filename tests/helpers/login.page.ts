import { type Page, expect } from "@playwright/test";

export class LoginPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Locators (getByTestId → getByRole → locator) ────────────────────────────
  loginNavBtn()   { return this.page.getByRole("button", { name: "Login" }); }
  emailField()    { return this.page.getByRole("textbox", { name: /email/i }); }
  passwordField() { return this.page.getByLabel("Password"); }
  submitBtn()     { return this.page.getByRole("button", { name: /log in|sign in/i }); }
  forgotLink()    { return this.page.getByRole("button", { name: "Forgot password?" }); }
  signUpLink()    { return this.page.getByRole("link", { name: /sign up|get started/i }); }
  modal()         { return this.page.getByRole("dialog").filter({ has: this.page.locator("input[type='password']") }); }
  errorMsg()      { return this.page.getByRole("alert").or(this.page.locator("[aria-live], [class*='error']")); }

  // ── Actions ─────────────────────────────────────────────────────────────────
  async goto() {
    await this.page.goto("/", { waitUntil: "domcontentloaded" });
  }

  async openModal() {
    await this.loginNavBtn().click();
    await expect(this.modal()).toBeVisible();
  }

  async fillAndSubmit(opts: { email: string; password: string }) {
    await this.emailField().fill(opts.email);
    await this.passwordField().fill(opts.password);
    await this.submitBtn().click();
  }

  async errorText(): Promise<string> {
    const el = this.errorMsg().first();
    await expect(el).toBeVisible();
    return (await el.textContent()) ?? "";
  }
}
