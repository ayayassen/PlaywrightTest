/**
 * Starships — Functional Tests
 * Covers: TC-018, TC-019, TC-020, TC-021
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertOk, assertPaginationEnvelope, assertFirstPage } from '../../../src/helpers/assertions';
import { STARSHIPS } from '../../../src/data/test-data';

test.describe('Starships — Functional', () => {

  // TC-018
  test('TC-018 | GET /starships/9/ returns the Death Star with correct fields', async ({ starshipsPage }) => {
    const { response, body } = await starshipsPage.getById(STARSHIPS.DEATH_STAR.id);
    assertOk(response);
    expect(body.name).toBe(STARSHIPS.DEATH_STAR.name);
    expect(body.starship_class).toBe(STARSHIPS.DEATH_STAR.starship_class);
    expect(body.hyperdrive_rating).toBe(STARSHIPS.DEATH_STAR.hyperdrive_rating);
    expect(body.url).toBe(STARSHIPS.DEATH_STAR.url);
    expect(body.films.length).toBeGreaterThan(0);
  });

  // TC-019
  test('TC-019 | GET /starships/ returns paginated envelope with results', async ({ starshipsPage }) => {
    const { response, body } = await starshipsPage.list();
    assertOk(response);
    assertPaginationEnvelope(body);
    assertFirstPage(body);
    expect(body.results.length).toBeGreaterThan(0);
  });

  // TC-020
  test('TC-020 | Search for "Millennium" returns the Millennium Falcon', async ({ starshipsPage }) => {
    const { response, body } = await starshipsPage.list({ search: 'Millennium' });
    assertOk(response);
    expect(body.count).toBeGreaterThanOrEqual(1);
    const match = body.results.find((s) => s.name === STARSHIPS.MILLENNIUM_FALCON.name);
    expect(match, 'Millennium Falcon must appear in search results').toBeDefined();
  });

  // TC-021
  test('TC-021 | MGLT field is present and is "unknown" or a numeric string', async ({ starshipsPage }) => {
    const { response, body } = await starshipsPage.getById(STARSHIPS.DEATH_STAR.id);
    assertOk(response);
    expect(body).toHaveProperty('MGLT');
    const isValid = body.MGLT === 'unknown' || /^\d+$/.test(body.MGLT);
    expect(isValid, `MGLT must be "unknown" or numeric, got: "${body.MGLT}"`).toBe(true);
  });

});
