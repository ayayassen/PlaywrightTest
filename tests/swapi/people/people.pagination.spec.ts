/**
 * People — Pagination Tests
 * Covers: TC-045-052
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertOk, assertClientError, assertFirstPage, assertLastPage, assertHasNextPage } from '../../../src/helpers/assertions';
import { INVALID_PAGES, PAGINATION } from '../../../src/data/test-data';

test.describe('People — Pagination', () => {

  // TC-045
  test('TC-045 | Page 1 has previous=null and next is a URL', async ({ peoplePage }) => {
    const { response, body } = await peoplePage.list();
    assertOk(response);
    assertFirstPage(body);
    assertHasNextPage(body);
    expect(typeof body.next).toBe('string');
    expect(body.next).toContain('page=2');
  });

  // TC-046
  test('TC-046 | Page 2 results are disjoint from page 1', async ({ peoplePage }) => {
    const [p1, p2] = await Promise.all([peoplePage.list({ page: 1 }), peoplePage.list({ page: 2 })]);
    assertOk(p1.response);
    assertOk(p2.response);
    const p1Names = new Set(p1.body.results.map((p) => p.name));
    const overlap = p2.body.results.filter((p) => p1Names.has(p.name));
    expect(overlap).toHaveLength(0);
    expect(p2.body.previous).not.toBeNull();
  });

  // TC-047
  test('TC-047 | Last page has next=null and previous is a URL', async ({ peoplePage }) => {
    const first = await peoplePage.list();
    assertOk(first.response);
    const lastPage = Math.ceil(first.body.count / PAGINATION.DEFAULT_PAGE_SIZE);
    const last = await peoplePage.list({ page: lastPage });
    assertOk(last.response);
    assertLastPage(last.body);
    expect(last.body.previous).not.toBeNull();
  });

  for (const page of INVALID_PAGES) {
    test(`TC-048/049/050/051 | GET /people/?page=${page} returns a 4xx, not 5xx`, async ({ peoplePage }) => {
      const { response } = await peoplePage.list({ page: Number(page) });
      assertClientError(response);
      expect(response.status()).toBeLessThan(500);
    });
  }

  // TC-052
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
