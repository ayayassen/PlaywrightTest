/**
 * Starships — Schema Validation Tests
 *
 * Covers: TC-025, TC-026, TC-027, TC-028
 *
 * Starships have the largest schema (18 fields) and include the MGLT field
 * that is often absent from informal documentation — worth explicit coverage.
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import {
  assertOk,
  assertSchema,
  assertIso8601,
  assertEditedAfterCreated,
  assertSelfUrl,
  assertSwapiUrl,
} from '../../../src/helpers/assertions';
import { STARSHIP_SCHEMA } from '../../../src/schemas/starships.schema';
import { STARSHIPS } from '../../../src/data/test-data';

test.describe('Starships — Schema', () => {

  // -------------------------------------------------------------------------
  // TC-025: All 18 required fields present with correct types
  // -------------------------------------------------------------------------
  test('TC-025 | GET /starships/9/ response matches the Starship schema (all 18 fields)', async ({ starships }) => {
    const { response, body } = await starships.getById(STARSHIPS.DEATH_STAR.id);

    assertOk(response);
    assertSchema(body, STARSHIP_SCHEMA, 'Starship schema');
  });

  // -------------------------------------------------------------------------
  // TC-026: ISO-8601 dates and temporal ordering
  // -------------------------------------------------------------------------
  test('TC-026 | created and edited are ISO-8601 and edited >= created', async ({ starships }) => {
    const { response, body } = await starships.getById(STARSHIPS.DEATH_STAR.id);

    assertOk(response);
    assertIso8601(body.created, 'created');
    assertIso8601(body.edited, 'edited');
    assertEditedAfterCreated(body.created, body.edited);
  });

  // -------------------------------------------------------------------------
  // TC-027: Self-referencing url field
  // -------------------------------------------------------------------------
  test('TC-027 | url field matches the canonical request URL', async ({ starships }) => {
    const { response, body } = await starships.getById(STARSHIPS.DEATH_STAR.id);

    assertOk(response);
    assertSelfUrl(body.url, STARSHIPS.DEATH_STAR.url);
  });

  // -------------------------------------------------------------------------
  // TC-028: pilots and films arrays contain valid SWAPI URLs
  // -------------------------------------------------------------------------
  test('TC-028 | pilots and films arrays contain valid SWAPI URLs', async ({ starships }) => {
    // Use X-wing (12) — it has known pilots (Luke, Wedge, etc.)
    const { response, body } = await starships.getById(STARSHIPS.X_WING.id);

    assertOk(response);
    expect(body.pilots.length).toBeGreaterThan(0);
    for (const url of body.pilots) assertSwapiUrl(url, 'pilots[]');
    for (const url of body.films)  assertSwapiUrl(url, 'films[]');
  });

});
