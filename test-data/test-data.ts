// Generates a unique email for each test run to avoid duplicate-registration conflicts
export function uniqueEmail() {
  return `qa.test+${Date.now()}@mailinator.com`;
}

export const VALID = {
  password: "Test@1234!",
};

// Set TEST_USER_EMAIL and TEST_USER_PASSWORD in your environment to run TC-020
export const LOGIN_USER = {
  email:    process.env.TEST_USER_EMAIL    ?? "",
  password: process.env.TEST_USER_PASSWORD ?? "",
};

export const ONBOARDING = {
  firstName:   "Test",
  lastName:    "User",
  companyName: "QA Automation",
};

export const INVALID_EMAILS = [
  { label: "no @ symbol",         value: "plainaddress" },
  { label: "no local part",       value: "@missinglocal.com" },
  { label: "no TLD",              value: "user@domain" },
  { label: "double @",            value: "two@@signs.com" },
  { label: "space in local part", value: "space in@email.com" },
];
