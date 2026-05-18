import { expect } from "@playwright/test";
import type { LoginActions } from "./login.actions";

export class LoginAssertions {
  constructor(private readonly actions: LoginActions) {}

  // ── Modal ─────────────────────────────────────────────────────────────────────

  async modalIsVisible() { await expect(this.actions.modal()).toBeVisible(); }
  async modalIsHidden()  { await expect(this.actions.modal()).toBeHidden(); }

  // ── Form elements ─────────────────────────────────────────────────────────────

  async emailFieldIsVisible()    { await expect(this.actions.emailField()).toBeVisible(); }
  async passwordFieldIsVisible() { await expect(this.actions.passwordField()).toBeVisible(); }
  async submitIsVisible()        { await expect(this.actions.submitBtn()).toBeVisible(); }
  async submitIsDisabled()       { await expect(this.actions.submitBtn()).toBeDisabled(); }
  async forgotLinkIsVisible()    { await expect(this.actions.forgotLink()).toBeVisible(); }
  async signUpLinkIsVisible()    { await expect(this.actions.signUpLink()).toBeVisible(); }

  async passwordTypeIsPassword() { await expect(this.actions.passwordField()).toHaveAttribute("type", "password"); }
  async passwordTypeIsText()     { await expect(this.actions.passwordField()).toHaveAttribute("type", "text"); }

  // ── Forgot-password flow ──────────────────────────────────────────────────────

  async resetEmailIsVisible()  { await expect(this.actions.resetEmailField()).toBeVisible(); }
  async resetSubmitIsVisible() { await expect(this.actions.resetSubmitBtn()).toBeVisible(); }

  // ── Error ─────────────────────────────────────────────────────────────────────

  async errorContains(pattern: RegExp) {
    const el = this.actions.errorMsg().first();
    await expect(el).toBeVisible();
    const text = (await el.textContent()) ?? "";
    expect(text.toLowerCase()).toMatch(pattern);
  }

  // ── Navigation ────────────────────────────────────────────────────────────────

  async redirectedAfterLogin() {
    await expect(this.actions.page).toHaveURL(/dashboard|onboard|home|\//);
    await expect(this.actions.modal()).toBeHidden();
  }
}
