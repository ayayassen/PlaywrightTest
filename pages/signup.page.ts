import { type Page, expect } from "@playwright/test";

export class SignupPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Locators ──────────────────────────────────────────────────────────────────

  // Modal — used only for visibility checks (toBeVisible / toBeHidden)
  modal() {
    return this.page.locator(".auth-ui-wrapper-modal");
  }

  emailField() {
    return this.page.getByLabel("Sign up with your email");
  }
  passwordField() {
    return this.page.getByLabel("Password");
  }

  closeBtn() {
    return this.page.getByRole("button", { name: "Close" });
  }
  submitBtn() {
    return this.page.getByRole("button", { name: "Create your free account" });
  }
  getStartedBtn() {
    return this.page.getByRole("button", { name: "Get started" });
  }
  googleBtn() {
    return this.page.getByRole("button", { name: "Google" });
  }
  linkedInBtn() {
    return this.page.getByRole("button", { name: "LinkedIn" });
  }

  // ── Onboarding step (shown after initial email/password signup) ──────────────

  // Confirmation that the onboarding modal opened
  redirectPage() {
    return this.page
      .locator("#authUISignUp_segmentation")
      .getByText("Which of the following");
  }

  firstNameField() {
    return this.page.getByLabel("First name");
  }
  lastNameField() {
    return this.page.getByLabel("Last name");
  }
  companyNameField() {
    return this.page.getByLabel("Company name");
  }

  // Ant Design Select — scoped to its form item row, targeted by combobox role
  segmentationSelect() {
    return this.page
      .locator(".auth-ui-signup-segmentation-field")
      .getByRole("combobox");
  }

  // Dropdown options rendered as a body-level portal by Ant Design
  segmentationOptions() {
    return this.page
      .locator(".ant-select-dropdown:not(.ant-select-dropdown-hidden)")
      .getByRole("option");
  }

  onboardingSubmitBtn() {
    return this.page.getByRole("button", { name: "Sign up" });
  }

  // Confirmation that onboarding completed — verification email was sent
  verificationPage() {
    return this.page.getByRole("button", { name: "Resend email" });
  }

  // ── <a href="..."> — has link role ───────────────────────────────────────────
  termsLink() {
    return this.page.getByRole("link", { name: "terms and conditions" });
  }

  // <a> with no href — no ARIA link role, must use getByText scoped to its container
  logInLink() {
    return this.page.locator(".auth-ui-no-account-text").getByText("Log in");
  }

  // Login submit button — used to confirm the modal switched to the login form
  loginFormSubmitBtn() {
    return this.page.getByRole("button", { name: "Log in" });
  }

  // Password eye icon — no aria-label, last-resort CSS hook
  passwordToggle() {
    return this.page.locator(".ant-input-suffix");
  }

  // Ant Design writes validation errors here
  errorMsg() {
    return this.page.locator(".ant-form-item-explain");
  }

  // ── Actions ───────────────────────────────────────────────────────────────────

  async goto() {
    await this.page.goto("/", { waitUntil: "domcontentloaded" });
  }

  async openPopup() {
    await this.getStartedBtn().first().click();
    await expect(this.modal()).toBeVisible();
  }

  async fillForm(opts: { email?: string; password?: string }) {
    if (opts.email !== undefined) await this.emailField().fill(opts.email);
    if (opts.password !== undefined)
      await this.passwordField().fill(opts.password);
  }

  async fillAndSubmit(opts: { email: string; password: string }) {
    await this.fillForm(opts);
    await this.submitBtn().click();
  }

  async fillOnboarding(opts: {
    firstName: string;
    lastName: string;
    companyName: string;
  }) {
    await this.firstNameField().fill(opts.firstName);
    await this.lastNameField().fill(opts.lastName);
    await this.companyNameField().fill(opts.companyName);
    await this.segmentationSelect().click();
    await this.segmentationOptions().first().click();
    await this.onboardingSubmitBtn().click();
  }

  async errorText(): Promise<string> {
    const el = this.errorMsg().first();
    await expect(el).toBeVisible();
    return (await el.textContent()) ?? "";
  }
}
