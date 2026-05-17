/**
 * People — Schema Validation Tests
 * Covers: TC-022, TC-026, TC-027, TC-028
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertOk, assertSchema, assertIso8601, assertEditedAfterCreated, assertSelfUrl, assertSwapiUrl } from '../../../src/helpers/assertions';
import { PERSON_SCHEMA } from '../../../src/schemas/people.schema';
import { PEOPLE } from '../../../src/data/test-data';

test.describe('People — Schema', () => {

  // TC-022
  test('TC-022 | GET /people/1/ response matches the Person schema (all 16 fields)', async ({ peoplePage }) => {
    const { response, body } = await peoplePage.getById(PEOPLE.LUKE_SKYWALKER.id);
    assertOk(response);
    assertSchema(body, PERSON_SCHEMA, 'Person schema');
  });

  // TC-026
  test('TC-026 | created and edited are ISO-8601 and edited >= created', async ({ peoplePage }) => {
    const { response, body } = await peoplePage.getById(PEOPLE.LUKE_SKYWALKER.id);
    assertOk(response);
    assertIso8601(body.created, 'created');
    assertIso8601(body.edited, 'edited');
    assertEditedAfterCreated(body.created, body.edited);
  });

  // TC-027
  test('TC-027 | url field matches the canonical request URL', async ({ peoplePage }) => {
    const { response, body } = await peoplePage.getById(PEOPLE.LUKE_SKYWALKER.id);
    assertOk(response);
    assertSelfUrl(body.url, PEOPLE.LUKE_SKYWALKER.url);
  });

  // TC-028
  test('TC-028 | films, vehicles, starships, species arrays contain valid SWAPI URLs', async ({ peoplePage }) => {
    const { response, body } = await peoplePage.getById(PEOPLE.LUKE_SKYWALKER.id);
    assertOk(response);
    expect(body.films.length).toBeGreaterThan(0);
    for (const url of body.films)     assertSwapiUrl(url, 'films[]');
    expect(body.starships.length).toBeGreaterThan(0);
    for (const url of body.starships) assertSwapiUrl(url, 'starships[]');
    for (const url of body.vehicles)  assertSwapiUrl(url, 'vehicles[]');
    for (const url of body.species)   assertSwapiUrl(url, 'species[]');
  });

});
