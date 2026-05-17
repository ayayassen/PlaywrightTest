import { test as base } from '@playwright/test';
import { PeoplePage, FilmsPage, PlanetsPage, StarshipsPage } from '../pages';

/**
 * Playwright fixture bag — injects one Page Object per API resource.
 *
 * Import `test` from this file instead of `@playwright/test` in every
 * spec so the four page objects are available as named parameters:
 *
 *   test('...', async ({ peoplePage, filmsPage }) => { ... })
 *
 * Each Page Object is instantiated fresh per test worker, giving a clean
 * slate for request context without any shared mutable state.
 */
type ApiFixtures = {
  peoplePage: PeoplePage;
  filmsPage: FilmsPage;
  planetsPage: PlanetsPage;
  starshipsPage: StarshipsPage;
};

export const test = base.extend<ApiFixtures>({
  peoplePage:    async ({ request }, use) => { await use(new PeoplePage(request)); },
  filmsPage:     async ({ request }, use) => { await use(new FilmsPage(request)); },
  planetsPage:   async ({ request }, use) => { await use(new PlanetsPage(request)); },
  starshipsPage: async ({ request }, use) => { await use(new StarshipsPage(request)); },
});

export { expect } from '@playwright/test';
export * from '../data/test-data';
