/**
 * Planets — Functional Tests
 *
 * Covers: TC-014, TC-015, TC-016, TC-017
 *
 * Verifies planet data accuracy and validates domain-specific rules such as
 * the population field constraint (must be "unknown" or a numeric string).
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import {
  assertOk,
  assertPaginationEnvelope,
  assertFirstPage,
  assertHasNextPage,
  assertPopulationField,
} from '../../../src/helpers/assertions';
import { PLANETS } from '../../../src/data/test-data';
import { Planet } from '../../../src/types/planets.types';

test.describe('Planets — Functional', () => {

  // -------------------------------------------------------------------------
  // TC-014: Get Tatooine by ID — verify key fields
  // -------------------------------------------------------------------------
  test('TC-014 | GET /planets/1/ returns Tatooine with correct fields', async ({ planets }) => {
    const { response, body } = await planets.getById(PLANETS.TATOOINE.id);

    assertOk(response);
    expect(body.name).toBe(PLANETS.TATOOINE.name);
    expect(body.climate).toBe(PLANETS.TATOOINE.climate);
    expect(body.terrain).toBe(PLANETS.TATOOINE.terrain);
    expect(body.url).toBe(PLANETS.TATOOINE.url);

    // Tatooine must have at least one resident and appear in at least one film
    expect(body.residents.length).toBeGreaterThan(0);
    expect(body.films.length).toBeGreaterThan(0);
  });

  // -------------------------------------------------------------------------
  // TC-015: Planets list returns paginated envelope
  // -------------------------------------------------------------------------
  test('TC-015 | GET /planets/ returns paginated envelope and has more than one page', async ({ planets }) => {
    const { response, body } = await planets.list();

    assertOk(response);
    assertPaginationEnvelope(body);
    assertFirstPage(body);
    // SWAPI has 60+ planets — expect multiple pages
    assertHasNextPage(body);
  });

  // -------------------------------------------------------------------------
  // TC-016: Search for Tatooine by name — exact match in results
  // -------------------------------------------------------------------------
  test('TC-016 | Search for "Tatooine" returns exactly that planet', async ({ planets }) => {
    const { response, body } = await planets.list({ search: 'Tatooine' });

    assertOk(response);
    expect(body.count).toBeGreaterThanOrEqual(1);
    const match = body.results.find((p) => p.name === PLANETS.TATOOINE.name);
    expect(match, 'Tatooine must appear in search results').toBeDefined();
  });

  // -------------------------------------------------------------------------
  // TC-017: population field is "unknown" or a numeric string across all
  //          planets on the first page
  // -------------------------------------------------------------------------
  test('TC-017 | population field is "unknown" or a numeric string for every planet', async ({ planets }) => {
    const { response, body } = await planets.list();

    assertOk(response);
    for (const planet of body.results as Planet[]) {
      assertPopulationField(planet.population);
    }
  });

});
