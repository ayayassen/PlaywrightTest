/**
 * Films — Functional Tests
 *
 * Covers: TC-010, TC-011, TC-012, TC-013
 *
 * Films are unique in SWAPI: the list endpoint returns all 6 films without
 * pagination (next: null on page 1).  Tests here verify both the list
 * contract and per-film field accuracy.
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import {
  assertOk,
  assertPaginationEnvelope,
  assertFirstPage,
  assertLastPage,
  assertUniqueEpisodeIds,
} from '../../../src/helpers/assertions';
import { FILMS } from '../../../src/data/test-data';
import { Film } from '../../../src/types/films.types';

test.describe('Films — Functional', () => {

  // -------------------------------------------------------------------------
  // TC-010: Get A New Hope by ID
  // -------------------------------------------------------------------------
  test('TC-010 | GET /films/1/ returns A New Hope with correct fields', async ({ films }) => {
    const { response, body } = await films.getById(FILMS.A_NEW_HOPE.id);

    assertOk(response);
    expect(body.title).toBe(FILMS.A_NEW_HOPE.title);
    expect(body.episode_id).toBe(FILMS.A_NEW_HOPE.episode_id);
    expect(body.director).toBe(FILMS.A_NEW_HOPE.director);
    expect(body.release_date).toBe(FILMS.A_NEW_HOPE.release_date);
    expect(body.url).toBe(FILMS.A_NEW_HOPE.url);

    // Characters, planets, starships must be non-empty arrays for this film
    expect(body.characters.length).toBeGreaterThan(0);
    expect(body.planets.length).toBeGreaterThan(0);
    expect(body.starships.length).toBeGreaterThan(0);
  });

  // -------------------------------------------------------------------------
  // TC-011: Films list returns all 6 films in a single page (no pagination)
  // -------------------------------------------------------------------------
  test('TC-011 | GET /films/ returns all 6 films without pagination', async ({ films }) => {
    const { response, body } = await films.list();

    assertOk(response);
    assertPaginationEnvelope(body);
    assertFirstPage(body);

    // Films endpoint returns all records on one page — next must be null.
    assertLastPage(body);

    expect(body.count).toBe(FILMS.TOTAL_COUNT);
    expect(body.results).toHaveLength(FILMS.TOTAL_COUNT);
  });

  // -------------------------------------------------------------------------
  // TC-012: Search films by title keyword
  // -------------------------------------------------------------------------
  test('TC-012 | Search for "Hope" returns A New Hope', async ({ films }) => {
    const { response, body } = await films.list({ search: 'Hope' });

    assertOk(response);
    expect(body.count).toBeGreaterThanOrEqual(1);
    const match = body.results.find((f) => f.title === FILMS.A_NEW_HOPE.title);
    expect(match, '"A New Hope" must appear in search results for "Hope"').toBeDefined();
  });

  // -------------------------------------------------------------------------
  // TC-013: episode_id values across all 6 films are unique integers
  // -------------------------------------------------------------------------
  test('TC-013 | All films have unique integer episode_id values', async ({ films }) => {
    const { response, body } = await films.list();

    assertOk(response);

    // episode_id must be a JSON number (not a string)
    for (const film of body.results) {
      expect(typeof film.episode_id, `episode_id of "${film.title}" must be a number`).toBe('number');
    }

    const episodeIds = (body.results as Film[]).map((f) => f.episode_id);
    assertUniqueEpisodeIds(episodeIds);
  });

});
