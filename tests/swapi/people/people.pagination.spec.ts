/**
 * People — Pagination Tests
 *
 * Covers: TC-045, TC-046, TC-047, TC-048, TC-049, TC-050, TC-051, TC-052
 *
 * Pagination is one of the highest-risk areas for public APIs — infinite
 * loops, off-by-one counts, and unhandled page values all cause silent
 * data corruption for API consumers.
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import {
  assertOk,
  assertClientError,
  assertFirstPage,
  assertLastPage,
  assertHasNextPage,
} from '../../../src/helpers/assertions';
import { INVALID_PAGES, PAGINATION } from '../../../src/data/test-data';

test.describe('People — Pagination', () => {

  // -------------------------------------------------------------------------
  // TC-045: Page 1 has previous=null and a next URL
  // -------------------------------------------------------------------------
  test('TC-045 | Page 1 has previous=null and next is a URL', async ({ people }) => {
    const { response, body } = await people.list();

    assertOk(response);
    assertFirstPage(body);
    assertHasNextPage(body);
    expect(typeof body.next).toBe('string');
    expect(body.next).toContain('page=2');
  });

  // -------------------------------------------------------------------------
  // TC-046: Page 2 results are different from page 1
  // -------------------------------------------------------------------------
  test('TC-046 | Page 2 results are disjoint from page 1', async ({ people }) => {
    const [p1, p2] = await Promise.all([
      people.list({ page: 1 }),
      people.list({ page: 2 }),
    ]);

    assertOk(p1.response);
    assertOk(p2.response);

    const p1Names = new Set(p1.body.results.map((p) => p.name));
    const overlap = p2.body.results.filter((p) => p1Names.has(p.name));
    expect(overlap).toHaveLength(0);

    // previous on page 2 must not be null
    expect(p2.body.previous).not.toBeNull();
  });

  // -------------------------------------------------------------------------
  // TC-047: Last page has next=null
  // -------------------------------------------------------------------------
  test('TC-047 | Last page has next=null and previous is a URL', async ({ people }) => {
    // Walk to the last page dynamically so this test stays valid if SWAPI
    // adds more characters in future.
    const first = await people.list();
    assertOk(first.response);

    const totalCount = first.body.count;
    const lastPage = Math.ceil(totalCount / PAGINATION.DEFAULT_PAGE_SIZE);

    const last = await people.list({ page: lastPage });
    assertOk(last.response);
    assertLastPage(last.body);
    expect(last.body.previous).not.toBeNull();
  });

  // -------------------------------------------------------------------------
  // TC-048 – TC-051: Invalid page values must not produce a 5xx
  // -------------------------------------------------------------------------
  for (const page of INVALID_PAGES) {
    test(`TC-048/049/050/051 | GET /people/?page=${page} returns a 4xx, not 5xx`, async ({ people }) => {
      const { response } = await people.list({ page: Number(page) });

      assertClientError(response);
      expect(response.status()).toBeLessThan(500);
    });
  }

  // -------------------------------------------------------------------------
  // TC-052: Unknown query parameters are silently ignored — still returns 200
  // -------------------------------------------------------------------------
  test('TC-052 | Unknown query params are ignored — returns same count as baseline', async ({ request }) => {
    const [baseline, withJunk] = await Promise.all([
      request.get('https://swapi.dev/api/people/'),
      request.get('https://swapi.dev/api/people/?foo=bar&baz=qux'),
    ]);

    expect(baseline.status()).toBe(200);
    expect(withJunk.status()).toBe(200);

    const baseBody = await baseline.json();
    const junkBody = await withJunk.json();
    expect(junkBody.count).toBe(baseBody.count);
  });

});
