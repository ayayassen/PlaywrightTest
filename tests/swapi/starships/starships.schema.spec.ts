/**
 * Starships — Schema Validation Tests
 * Covers: TC-025, TC-026, TC-027, TC-028
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertOk, assertIso8601, assertEditedAfterCreated, assertSelfUrl, assertSwapiUrl } from '../../../src/helpers/assertions';
import { STARSHIPS } from '../../../src/data/test-data';

const STARSHIP_FIELDS = [
  'name', 'model', 'manufacturer', 'cost_in_credits', 'length',
  'max_atmosphering_speed', 'crew', 'passengers', 'cargo_capacity',
  'consumables', 'hyperdrive_rating', 'MGLT', 'starship_class',
  'pilots', 'films', 'created', 'edited', 'url',
];

test.describe('Starships — Schema', () => {

  // TC-025
  test('TC-025 | GET /starships/9/ response has all 18 required Starship fields', async ({ starshipsPage }) => {
    const { response, body } = await starshipsPage.getById(STARSHIPS.DEATH_STAR.id);
    assertOk(response);
    for (const field of STARSHIP_FIELDS) expect(body).toHaveProperty(field);
  });

  // TC-026
  test('TC-026 | created and edited are ISO-8601 and edited >= created', async ({ starshipsPage }) => {
    const { response, body } = await starshipsPage.getById(STARSHIPS.DEATH_STAR.id);
    assertOk(response);
    assertIso8601(body.created, 'created');
    assertIso8601(body.edited, 'edited');
    assertEditedAfterCreated(body.created, body.edited);
  });

  // TC-027
  test('TC-027 | url field matches the canonical request URL', async ({ starshipsPage }) => {
    const { response, body } = await starshipsPage.getById(STARSHIPS.DEATH_STAR.id);
    assertOk(response);
    assertSelfUrl(body.url, STARSHIPS.DEATH_STAR.url);
  });

  // TC-028
  test('TC-028 | pilots and films arrays contain valid SWAPI URLs', async ({ starshipsPage }) => {
    const { response, body } = await starshipsPage.getById(STARSHIPS.X_WING.id);
    assertOk(response);
    expect(body.pilots.length).toBeGreaterThan(0);
    for (const url of body.pilots) assertSwapiUrl(url, 'pilots[]');
    for (const url of body.films)  assertSwapiUrl(url, 'films[]');
  });

});
