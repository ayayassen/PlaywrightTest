import { test as base } from '@playwright/test';
import { PeopleClient } from '../api/people.client';
import { FilmsClient } from '../api/films.client';
import { PlanetsClient } from '../api/planets.client';
import { StarshipsClient } from '../api/starships.client';

/**
 * Typed fixture bag injected into every test that imports `test` from here
 * instead of from `@playwright/test`.
 *
 * Clients are instantiated fresh per test because Playwright reuses the
 * request context across tests in the same worker — wrapping in a fixture
 * gives us a clean point to extend with auth headers, custom logging, etc.
 * later without touching test files.
 */
type ApiFixtures = {
  people: PeopleClient;
  films: FilmsClient;
  planets: PlanetsClient;
  starships: StarshipsClient;
};

export const test = base.extend<ApiFixtures>({
  people: async ({ request }, use) => {
    await use(new PeopleClient(request));
  },
  films: async ({ request }, use) => {
    await use(new FilmsClient(request));
  },
  planets: async ({ request }, use) => {
    await use(new PlanetsClient(request));
  },
  starships: async ({ request }, use) => {
    await use(new StarshipsClient(request));
  },
});

export { expect } from '@playwright/test';
