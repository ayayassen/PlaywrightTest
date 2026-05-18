import { test as base } from "@playwright/test";
import { SignupActions }    from "../pages/signup.actions";
import { SignupAssertions } from "../pages/signup.assertions";
import { LoginActions }     from "../pages/login.actions";
import { LoginAssertions }  from "../pages/login.assertions";
import { SearchActions }    from "../pages/search.actions";
import { SearchAssertions } from "../pages/search.assertions";

type Fixtures = {
  signupActions: SignupActions;
  signupAssert:  SignupAssertions;
  loginActions:  LoginActions;
  loginAssert:   LoginAssertions;
  searchActions: SearchActions;
  searchAssert:  SearchAssertions;
};

export const test = base.extend<Fixtures>({
  signupActions: async ({ page }, use) =>           { await use(new SignupActions(page)); },
  signupAssert:  async ({ signupActions }, use) =>  { await use(new SignupAssertions(signupActions)); },
  loginActions:  async ({ page }, use) =>           { await use(new LoginActions(page)); },
  loginAssert:   async ({ loginActions }, use) =>   { await use(new LoginAssertions(loginActions)); },
  searchActions: async ({ page }, use) =>           { await use(new SearchActions(page)); },
  searchAssert:  async ({ searchActions }, use) =>  { await use(new SearchAssertions(searchActions)); },
});

export { expect, request } from "@playwright/test";
