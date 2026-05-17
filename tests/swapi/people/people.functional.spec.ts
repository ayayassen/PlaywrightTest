/**
 * People — Functional Tests
 *
 * Covers: TC-004, TC-005, TC-006, TC-007, TC-008, TC-009
 *
 * Happy-path tests that verify SWAPI returns the correct data for
 * well-known characters.  Every assertion maps to a known field value
 * in the live dataset, not a generated or approximate value.
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertOk, assertPaginationEnvelope, assertFirstPage } from '../../../src/helpers/assertions';
import { PEOPLE, PAGINATION } from '../../../src/data/test-data';

test.describe('People — Functional', () => {

  // -------------------------------------------------------------------------
  // TC-004: Get Luke Skywalker by ID
  // -------------------------------------------------------------------------
  test('TC-004 | GET /people/1/ returns Luke Skywalker with correct fields', async ({ people }) => {
    const { response, body } = await people.getById(PEOPLE.LUKE_SKYWALKER.id);

    assertOk(response);
    expect(body.name).toBe(PEOPLE.LUKE_SKYWALKER.name);
    expect(body.height).toBe(PEOPLE.LUKE_SKYWALKER.height);
    expect(body.mass).toBe(PEOPLE.LUKE_SKYWALKER.mass);
    expect(body.hair_color).toBe(PEOPLE.LUKE_SKYWALKER.hair_color);
    expect(body.skin_color).toBe(PEOPLE.LUKE_SKYWALKER.skin_color);
    expect(body.eye_color).toBe(PEOPLE.LUKE_SKYWALKER.eye_color);
    expect(body.birth_year).toBe(PEOPLE.LUKE_SKYWALKER.birth_year);
    expect(body.gender).toBe(PEOPLE.LUKE_SKYWALKER.gender);
    expect(body.homeworld).toBe(PEOPLE.LUKE_SKYWALKER.homeworldUrl);
    expect(body.url).toBe(PEOPLE.LUKE_SKYWALKER.url);
  });

  // -------------------------------------------------------------------------
  // TC-005: Paginated people list — structure
  // -------------------------------------------------------------------------
  test('TC-005 | GET /people/ returns paginated envelope with results', async ({ people }) => {
    const { response, body } = await people.list();

    assertOk(response);
    assertPaginationEnvelope(body);
    assertFirstPage(body);
    expect(body.results.length).toBeGreaterThan(0);
    expect(body.results.length).toBeLessThanOrEqual(PAGINATION.DEFAULT_PAGE_SIZE);
  });

  // -------------------------------------------------------------------------
  // TC-006: Total count matches sum of paginated results
  // -------------------------------------------------------------------------
  test('TC-006 | Total count matches sum of all paginated results', async ({ people }) => {
    const firstPage = await people.list();
    assertOk(firstPage.response);

    const totalCount = firstPage.body.count;
    let collected = firstPage.body.results.length;
    let page = 2;

    // Walk all pages; bail after 20 to guard against infinite loops.
    while (firstPage.body.next && collected < totalCount && page <= 20) {
      const next = await people.list({ page });
      assertOk(next.response);
      collected += next.body.results.length;
      page++;
      if (!next.body.next) break;
    }

    expect(collected).toBe(totalCount);
  });

  // -------------------------------------------------------------------------
  // TC-007: Search by name — exact match
  // -------------------------------------------------------------------------
  test('TC-007 | Search for "Luke" returns Luke Skywalker', async ({ people }) => {
    const { response, body } = await people.list({ search: 'Luke' });

    assertOk(response);
    expect(body.count).toBeGreaterThanOrEqual(1);
    const match = body.results.find((p) => p.name === PEOPLE.LUKE_SKYWALKER.name);
    expect(match, 'Luke Skywalker must appear in search results').toBeDefined();
  });

  // -------------------------------------------------------------------------
  // TC-008: Search is case-insensitive
  // -------------------------------------------------------------------------
  test('TC-008 | Search is case-insensitive — "luke" and "LUKE" return same count', async ({ people }) => {
    const [lower, upper] = await Promise.all([
      people.list({ search: 'luke' }),
      people.list({ search: 'LUKE' }),
    ]);

    assertOk(lower.response);
    assertOk(upper.response);
    expect(lower.body.count).toBe(upper.body.count);
  });

  // -------------------------------------------------------------------------
  // TC-009: Search with no matches returns empty results — not an error
  // -------------------------------------------------------------------------
  test('TC-009 | Search for non-existent name returns 200 with empty results', async ({ people }) => {
    const { response, body } = await people.list({ search: 'ZZZNOMATCH_XYZ_99' });

    assertOk(response);
    expect(body.count).toBe(0);
    expect(body.results).toHaveLength(0);
    expect(body.next).toBeNull();
    expect(body.previous).toBeNull();
  });

});
