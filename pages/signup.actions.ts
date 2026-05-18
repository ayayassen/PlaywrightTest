import { type Page, expect } from "@playwright/test";

export class SignupActions {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Locators ──────────────────────────────────────────────────────────────────

  modal()          { return this.page.locator(".auth-ui-wrapper-modal"); }

  emailField()     { return this.page.getByLabel("Sign up with your email"); }
  passwordField()  { return this.page.getByLabel("Password"); }

  closeBtn()       { return this.page.getByRole("button", { name: "Close" }); }
  submitBtn()      { return this.page.getByRole("button", { name: "Create your free account" }); }
  getStartedBtn()  { return this.page.getByRole("button", { name: "Get started" }); }
  googleBtn()      { return this.page.getByRole("button", { name: "Google" }); }
  linkedInBtn()    { return this.page.getByRole("button", { name: "LinkedIn" }); }

  termsLink()      { return this.page.getByRole("link", { name: "terms and conditions" }); }
  logInLink()      { return this.page.locator(".auth-ui-no-account-text").getByText("Log in"); }
  loginFormSubmitBtn() { return this.page.getByRole("button", { name: "Log in" }); }

  passwordToggle() { return this.page.locator(".ant-input-suffix"); }
  errorMsg()       { return this.page.locator(".ant-form-item-explain"); }

  // ── Onboarding step ───────────────────────────────────────────────────────────

  firstNameField()   { return this.page.getByLabel("First name"); }
  lastNameField()    { return this.page.getByLabel("Last name"); }
  companyNameField() { return this.page.getByLabel("Company name"); }

  segmentationSelect() {
    return this.page.locator(".auth-ui-signup-segmentation-field").getByRole("combobox");
  }

  segmentationOptions() {
    return this.page
      .locator(".ant-select-dropdown:not(.ant-select-dropdown-hidden)")
      .getByRole("option");
  }

  onboardingSubmitBtn() { return this.page.getByRole("button", { name: "Sign up" }); }
  verificationPage()    { return this.page.getByRole("button", { name: "Resend email" }); }

  // ── Actions ───────────────────────────────────────────────────────────────────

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

  async fillAndSubmit(opts: { email: string; password: string }) {
    await this.fillForm(opts);
    await this.submitBtn().click();
  }

  async fillOnboarding(opts: { firstName: string; lastName: string; companyName: string }) {
    await this.firstNameField().fill(opts.firstName);
    await this.lastNameField().fill(opts.lastName);
    await this.companyNameField().fill(opts.companyName);
    await this.segmentationSelect().click();
    await this.segmentationOptions().first().click();
    await this.onboardingSubmitBtn().click();
  }
}
