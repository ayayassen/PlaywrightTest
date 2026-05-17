/**
 * Starships — Negative Tests
 * Covers: TC-033, TC-041-044
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertNotFound, assertMethodNotAllowed, assertClientError } from '../../../src/helpers/assertions';
import { INVALID_IDS } from '../../../src/data/test-data';

test.describe('Starships — Negative', () => {

  // TC-033
  test('TC-033 | GET /starships/9999/ returns 404 with "Not found" detail', async ({ starshipsPage }) => {
    const response = await starshipsPage.getByRawId('9999');
    assertNotFound(response);
    const body = await response.json();
    expect(body.detail).toBe('Not found');
  });

  for (const id of INVALID_IDS) {
    test(`TC-035/036/037/038 | GET /starships/${id}/ is rejected with a 4xx`, async ({ starshipsPage }) => {
      const response = await starshipsPage.getByRawId(id);
      assertClientError(response);
      expect(response.status()).toBeLessThan(500);
    });
  }

  test('TC-041 | POST /starships/9/ returns 405', async ({ starshipsPage }) => { assertMethodNotAllowed(await starshipsPage.submitPost()); });
  test('TC-042 | PUT /starships/9/ returns 405',  async ({ starshipsPage }) => { assertMethodNotAllowed(await starshipsPage.submitPut()); });
  test('TC-043 | DELETE /starships/9/ returns 405', async ({ starshipsPage }) => { assertMethodNotAllowed(await starshipsPage.submitDelete()); });
  test('TC-044 | PATCH /starships/9/ returns 405', async ({ starshipsPage }) => { assertMethodNotAllowed(await starshipsPage.submitPatch()); });

});
