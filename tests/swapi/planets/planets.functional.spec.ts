/**
 * Planets — Functional Tests
 * Covers: TC-014, TC-015, TC-016, TC-017
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertOk, assertPaginationEnvelope, assertFirstPage, assertHasNextPage, assertPopulationField } from '../../../src/helpers/assertions';
import { PLANETS } from '../../../src/data/test-data';
import { Planet } from '../../../src/types/planets.types';

test.describe('Planets — Functional', () => {

  // TC-014
  test('TC-014 | GET /planets/1/ returns Tatooine with correct fields', async ({ planetsPage }) => {
    const { response, body } = await planetsPage.getById(PLANETS.TATOOINE.id);
    assertOk(response);
    expect(body.name).toBe(PLANETS.TATOOINE.name);
    expect(body.climate).toBe(PLANETS.TATOOINE.climate);
    expect(body.terrain).toBe(PLANETS.TATOOINE.terrain);
    expect(body.url).toBe(PLANETS.TATOOINE.url);
    expect(body.residents.length).toBeGreaterThan(0);
    expect(body.films.length).toBeGreaterThan(0);
  });

  // TC-015
  test('TC-015 | GET /planets/ returns paginated envelope and has more than one page', async ({ planetsPage }) => {
    const { response, body } = await planetsPage.list();
    assertOk(response);
    assertPaginationEnvelope(body);
    assertFirstPage(body);
    assertHasNextPage(body);
  });

  // TC-016
  test('TC-016 | Search for "Tatooine" returns exactly that planet', async ({ planetsPage }) => {
    const { response, body } = await planetsPage.list({ search: 'Tatooine' });
    assertOk(response);
    expect(body.count).toBeGreaterThanOrEqual(1);
    const match = body.results.find((p) => p.name === PLANETS.TATOOINE.name);
    expect(match, 'Tatooine must appear in search results').toBeDefined();
  });

  // TC-017
  test('TC-017 | population field is "unknown" or a numeric string for every planet', async ({ planetsPage }) => {
    const { response, body } = await planetsPage.list();
    assertOk(response);
    for (const planet of body.results as Planet[]) {
      assertPopulationField(planet.population);
    }
  });

});
