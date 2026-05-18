import { expect } from "@playwright/test";
import type { SignupActions } from "./signup.actions";

export class SignupAssertions {
  constructor(private readonly actions: SignupActions) {}

  // ── Modal ─────────────────────────────────────────────────────────────────────

  async modalIsVisible() { await expect(this.actions.modal()).toBeVisible(); }
  async modalIsHidden()  { await expect(this.actions.modal()).toBeHidden(); }

  // ── Form elements ─────────────────────────────────────────────────────────────

  async emailFieldIsVisible()      { await expect(this.actions.emailField()).toBeVisible(); }
  async emailFieldIsEmpty()        { expect(await this.actions.emailField().inputValue()).toBe(""); }

  async submitIsDisabled()         { await expect(this.actions.submitBtn()).toBeDisabled(); }
  async submitIsEnabled()          { await expect(this.actions.submitBtn()).toBeEnabled(); }
  async submitIsHidden()           { await expect(this.actions.submitBtn()).toBeHidden(); }
  async loginFormSubmitIsVisible() { await expect(this.actions.loginFormSubmitBtn()).toBeVisible(); }

  async passwordTypeIsPassword()   { await expect(this.actions.passwordField()).toHaveAttribute("type", "password"); }
  async passwordTypeIsText()       { await expect(this.actions.passwordField()).toHaveAttribute("type", "text"); }

  // ── Buttons / links ───────────────────────────────────────────────────────────

  async getStartedBtnIsVisible() { await expect(this.actions.getStartedBtn().first()).toBeVisible(); }
  async googleBtnIsVisible()     { await expect(this.actions.googleBtn()).toBeVisible(); }
  async linkedInBtnIsVisible()   { await expect(this.actions.linkedInBtn()).toBeVisible(); }
  async termsLinkIsVisible()     { await expect(this.actions.termsLink()).toBeVisible(); }
  async logInLinkIsVisible()     { await expect(this.actions.logInLink()).toBeVisible(); }

  // ── Onboarding / verification ─────────────────────────────────────────────────

  async onboardingIsVisible()   { await expect(this.actions.firstNameField()).toBeVisible(); }
  async verificationIsVisible() { await expect(this.actions.verificationPage()).toBeVisible(); }

  // ── Error ─────────────────────────────────────────────────────────────────────

  async errorContains(pattern: RegExp) {
    const el = this.actions.errorMsg().first();
    await expect(el).toBeVisible();
    const text = (await el.textContent()) ?? "";
    expect(text.toLowerCase()).toMatch(pattern);
  }

  // ── Navigation ────────────────────────────────────────────────────────────────

  async pageUrlMatches(pattern: RegExp) {
    await expect(this.actions.page).toHaveURL(pattern);
  }

  // ── Mobile geometry ───────────────────────────────────────────────────────────

  async modalFitsViewport(maxWidth: number) {
    const box = await this.actions.modal().boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(maxWidth);
  }

  async fieldsAreFullWidth(minWidth: number) {
    for (const field of [this.actions.emailField(), this.actions.passwordField()]) {
      const box = await field.boundingBox();
      expect(box!.width).toBeGreaterThan(minWidth);
    }
  }

  async submitMeetsTapTarget(minHeight: number) {
    const box = await this.actions.submitBtn().boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(minHeight);
  }
}
