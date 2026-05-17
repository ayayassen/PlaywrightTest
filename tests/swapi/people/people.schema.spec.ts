/**
 * People — Schema Validation Tests
 *
 * Covers: TC-022, TC-026, TC-027, TC-028
 *
 * Validates that every field in the Person contract is present with the
 * correct JSON type.  A schema regression (dropped field, type change) will
 * surface here before it causes confusing failures in functional tests.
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
import { PERSON_SCHEMA } from '../../../src/schemas/people.schema';
import { PEOPLE } from '../../../src/data/test-data';

test.describe('People — Schema', () => {

  // -------------------------------------------------------------------------
  // TC-022: All 16 required fields present with correct types
  // -------------------------------------------------------------------------
  test('TC-022 | GET /people/1/ response matches the Person schema (all 16 fields)', async ({ people }) => {
    const { response, body } = await people.getById(PEOPLE.LUKE_SKYWALKER.id);

    assertOk(response);
    assertSchema(body, PERSON_SCHEMA, 'Person schema');
  });

  // -------------------------------------------------------------------------
  // TC-026: ISO-8601 dates and temporal ordering (edited >= created)
  // -------------------------------------------------------------------------
  test('TC-026 | created and edited are ISO-8601 and edited >= created', async ({ people }) => {
    const { response, body } = await people.getById(PEOPLE.LUKE_SKYWALKER.id);

    assertOk(response);
    assertIso8601(body.created, 'created');
    assertIso8601(body.edited, 'edited');
    assertEditedAfterCreated(body.created, body.edited);
  });

  // -------------------------------------------------------------------------
  // TC-027: Self-referencing url field matches the canonical endpoint URL
  // -------------------------------------------------------------------------
  test('TC-027 | url field matches the canonical request URL', async ({ people }) => {
    const { response, body } = await people.getById(PEOPLE.LUKE_SKYWALKER.id);

    assertOk(response);
    assertSelfUrl(body.url, PEOPLE.LUKE_SKYWALKER.url);
  });

  // -------------------------------------------------------------------------
  // TC-028: All array fields contain valid SWAPI URLs (not nulls or bare IDs)
  // -------------------------------------------------------------------------
  test('TC-028 | films, vehicles, starships, species arrays contain valid SWAPI URLs', async ({ people }) => {
    const { response, body } = await people.getById(PEOPLE.LUKE_SKYWALKER.id);

    assertOk(response);

    // films — Luke should have at least one
    expect(body.films.length).toBeGreaterThan(0);
    for (const url of body.films) assertSwapiUrl(url, 'films[]');

    // starships — Luke pilots X-wing and Imperial Shuttle
    expect(body.starships.length).toBeGreaterThan(0);
    for (const url of body.starships) assertSwapiUrl(url, 'starships[]');

    // vehicles — may be empty array but must not contain non-SWAPI values
    for (const url of body.vehicles) assertSwapiUrl(url, 'vehicles[]');

    // species — may be empty for humans
    for (const url of body.species) assertSwapiUrl(url, 'species[]');
  });

});
