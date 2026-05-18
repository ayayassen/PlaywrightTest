import { type Page, expect } from "@playwright/test";

export class SignupPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Locators ──────────────────────────────────────────────────────────────────
  //
  // All locators use user-facing attributes (label text, button text, aria-label).
  // These survive CSS refactors and Ant Design upgrades because they are tied to
  // what the user sees and what accessibility tools read — not internal class names.

  // Modal — .auth-ui-wrapper-modal is the only stable hook for visibility checks
  // since the form has no data-testid. Used only for toBeVisible/toBeHidden, not
  // for scoping child locators.
  modal() {
    return this.page.locator(".auth-ui-wrapper-modal");
  }

  // Inputs — getByLabel uses the <label for="..."> text visible to the user.
  // More stable than IDs (which Ant Design generates from form names and can
  // change if the form is renamed) or CSS classes (which change in refactors).
  emailField() {
    return this.page.getByLabel("Sign up with your email");
  }
  passwordField() {
    return this.page.getByLabel("Password");
  }

  // Buttons — getByRole + exact button text / aria-label.
  // "Close" matches aria-label="Close" confirmed in the DOM.
  // OAuth buttons matched by their visible text ("Google", "LinkedIn").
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

  // termsLink — <a href="..."> so it has the link role, getByRole works fine.
  termsLink() {
    return this.page.getByRole("link", { name: "terms and conditions" });
  }

  // logInLink — <a> with NO href in the DOM, so it has no ARIA "link" role.
  // getByRole("link") would find nothing. Scoped to its parent container so
  // it doesn't match any other "Log in" text that may exist on the page.
  logInLink() {
    return this.page.locator(".auth-ui-no-account-text").getByText("Log in");
  }

  // After clicking logInLink() the modal switches to the login form.
  // This locates the login submit button so tests can confirm the switch happened.
  loginFormSubmitBtn() {
    return this.page.getByRole("button", { name: /^log in$|^sign in$/i });
  }

  // Password toggle — no data-testid, no aria-label on the clickable element.
  // .ant-input-suffix is the only available hook; acceptable as a last resort
  // since it sits directly inside the password field wrapper.
  passwordToggle() {
    return this.page.locator(".ant-input-suffix");
  }

  // Ant Design writes validation errors into .ant-form-item-explain.
  // No better option exists without data-testid on the error element.
  errorMsg() {
    return this.page.locator(".ant-form-explain");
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

  async submit() {
    await this.submitBtn().click();
  }

  async fillAndSubmit(opts: Parameters<SignupPage["fillForm"]>[0]) {
    await this.fillForm(opts);
    await this.submit();
  }

  async errorText(): Promise<string> {
    const el = this.errorMsg().first();
    await expect(el).toBeVisible();
    return (await el.textContent()) ?? "";
  }
}
