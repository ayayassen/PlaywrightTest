import { test as base } from "@playwright/test";
import { SignupPage } from "./signup.page";
import { LoginPage }  from "./login.page";
import { SearchPage } from "./search.page";

type Fixtures = {
  signup: SignupPage;
  login:  LoginPage;
  search: SearchPage;
};

export const test = base.extend<Fixtures>({
  signup: async ({ page }, use) => { await use(new SignupPage(page)); },
  login:  async ({ page }, use) => { await use(new LoginPage(page));  },
  search: async ({ page }, use) => { await use(new SearchPage(page)); },
});

export { expect, request } from "@playwright/test";
