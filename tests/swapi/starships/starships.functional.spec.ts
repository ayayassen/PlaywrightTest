/**
 * Starships — Functional Tests
 *
 * Covers: TC-018, TC-019, TC-020, TC-021
 *
 * Verifies starship data accuracy and validates SWAPI-specific field
 * constraints such as MGLT (megalights per hour) that must be "unknown"
 * or a numeric string.
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import {
  assertOk,
  assertPaginationEnvelope,
  assertFirstPage,
} from '../../../src/helpers/assertions';
import { STARSHIPS } from '../../../src/data/test-data';

test.describe('Starships — Functional', () => {

  // -------------------------------------------------------------------------
  // TC-018: Get Death Star by ID — verify key fields
  // -------------------------------------------------------------------------
  test('TC-018 | GET /starships/9/ returns the Death Star with correct fields', async ({ starships }) => {
    const { response, body } = await starships.getById(STARSHIPS.DEATH_STAR.id);

    assertOk(response);
    expect(body.name).toBe(STARSHIPS.DEATH_STAR.name);
    expect(body.starship_class).toBe(STARSHIPS.DEATH_STAR.starship_class);
    expect(body.hyperdrive_rating).toBe(STARSHIPS.DEATH_STAR.hyperdrive_rating);
    expect(body.url).toBe(STARSHIPS.DEATH_STAR.url);

    // Death Star appears in at least one film
    expect(body.films.length).toBeGreaterThan(0);
  });

  // -------------------------------------------------------------------------
  // TC-019: Starships list returns paginated envelope
  // -------------------------------------------------------------------------
  test('TC-019 | GET /starships/ returns paginated envelope with results', async ({ starships }) => {
    const { response, body } = await starships.list();

    assertOk(response);
    assertPaginationEnvelope(body);
    assertFirstPage(body);
    expect(body.results.length).toBeGreaterThan(0);
  });

  // -------------------------------------------------------------------------
  // TC-020: Search starships by name — Millennium Falcon
  // -------------------------------------------------------------------------
  test('TC-020 | Search for "Millennium" returns the Millennium Falcon', async ({ starships }) => {
    const { response, body } = await starships.list({ search: 'Millennium' });

    assertOk(response);
    expect(body.count).toBeGreaterThanOrEqual(1);
    const match = body.results.find((s) => s.name === STARSHIPS.MILLENNIUM_FALCON.name);
    expect(match, 'Millennium Falcon must appear in search results').toBeDefined();
  });

  // -------------------------------------------------------------------------
  // TC-021: MGLT field is present and valid ("unknown" or numeric string)
  //         — checked on the Death Star whose MGLT is a known value
  // -------------------------------------------------------------------------
  test('TC-021 | MGLT field is present and is "unknown" or a numeric string', async ({ starships }) => {
    const { response, body } = await starships.getById(STARSHIPS.DEATH_STAR.id);

    assertOk(response);
    expect(body).toHaveProperty('MGLT');

    const isValid = body.MGLT === 'unknown' || /^\d+$/.test(body.MGLT);
    expect(isValid, `MGLT must be "unknown" or numeric, got: "${body.MGLT}"`).toBe(true);
  });

});
