/**
 * Planets — Schema Validation Tests
 * Covers: TC-024, TC-026, TC-027, TC-028
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertOk, assertIso8601, assertEditedAfterCreated, assertSelfUrl, assertSwapiUrl } from '../../../src/helpers/assertions';
import { PLANETS } from '../../../src/data/test-data';

const PLANET_FIELDS = [
  'name', 'rotation_period', 'orbital_period', 'diameter', 'climate',
  'gravity', 'terrain', 'surface_water', 'population', 'residents',
  'films', 'created', 'edited', 'url',
];

test.describe('Planets — Schema', () => {

  // TC-024
  test('TC-024 | GET /planets/1/ response has all 14 required Planet fields', async ({ planetsPage }) => {
    const { response, body } = await planetsPage.getById(PLANETS.TATOOINE.id);
    assertOk(response);
    for (const field of PLANET_FIELDS) expect(body).toHaveProperty(field);
  });

  // TC-026
  test('TC-026 | created and edited are ISO-8601 and edited >= created', async ({ planetsPage }) => {
    const { response, body } = await planetsPage.getById(PLANETS.TATOOINE.id);
    assertOk(response);
    assertIso8601(body.created, 'created');
    assertIso8601(body.edited, 'edited');
    assertEditedAfterCreated(body.created, body.edited);
  });

  // TC-027
  test('TC-027 | url field matches the canonical request URL', async ({ planetsPage }) => {
    const { response, body } = await planetsPage.getById(PLANETS.TATOOINE.id);
    assertOk(response);
    assertSelfUrl(body.url, PLANETS.TATOOINE.url);
  });

  // TC-028
  test('TC-028 | residents and films arrays contain valid SWAPI URLs', async ({ planetsPage }) => {
    const { response, body } = await planetsPage.getById(PLANETS.TATOOINE.id);
    assertOk(response);
    for (const url of body.residents) assertSwapiUrl(url, 'residents[]');
    for (const url of body.films)     assertSwapiUrl(url, 'films[]');
  });

});
