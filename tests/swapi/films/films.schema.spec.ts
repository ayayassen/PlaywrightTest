/**
 * Films — Schema Validation Tests
 * Covers: TC-023, TC-026, TC-027, TC-028
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertOk, assertIso8601, assertEditedAfterCreated, assertSelfUrl, assertSwapiUrl } from '../../../src/helpers/assertions';
import { FILMS } from '../../../src/data/test-data';

const FILM_FIELDS = [
  'title', 'episode_id', 'opening_crawl', 'director', 'producer',
  'release_date', 'characters', 'planets', 'starships', 'vehicles',
  'species', 'created', 'edited', 'url',
];

test.describe('Films — Schema', () => {

  // TC-023
  test('TC-023 | GET /films/1/ response has all 14 required Film fields', async ({ filmsPage }) => {
    const { response, body } = await filmsPage.getById(FILMS.A_NEW_HOPE.id);
    assertOk(response);
    for (const field of FILM_FIELDS) expect(body).toHaveProperty(field);
  });

  // TC-026
  test('TC-026 | created and edited are ISO-8601 and edited >= created', async ({ filmsPage }) => {
    const { response, body } = await filmsPage.getById(FILMS.A_NEW_HOPE.id);
    assertOk(response);
    assertIso8601(body.created, 'created');
    assertIso8601(body.edited, 'edited');
    assertEditedAfterCreated(body.created, body.edited);
  });

  // TC-027
  test('TC-027 | url field matches the canonical request URL', async ({ filmsPage }) => {
    const { response, body } = await filmsPage.getById(FILMS.A_NEW_HOPE.id);
    assertOk(response);
    assertSelfUrl(body.url, FILMS.A_NEW_HOPE.url);
  });

  // TC-028
  test('TC-028 | characters, planets, starships, vehicles, species contain SWAPI URLs', async ({ filmsPage }) => {
    const { response, body } = await filmsPage.getById(FILMS.A_NEW_HOPE.id);
    assertOk(response);
    for (const url of body.characters) assertSwapiUrl(url, 'characters[]');
    for (const url of body.planets)    assertSwapiUrl(url, 'planets[]');
    for (const url of body.starships)  assertSwapiUrl(url, 'starships[]');
    for (const url of body.vehicles)   assertSwapiUrl(url, 'vehicles[]');
    for (const url of body.species)    assertSwapiUrl(url, 'species[]');
  });

});
