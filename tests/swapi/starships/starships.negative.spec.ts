/**
 * Starships — Negative Tests
 *
 * Covers: TC-033, TC-041–TC-044 (starships variant)
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import {
  assertNotFound,
  assertMethodNotAllowed,
  assertClientError,
} from '../../../src/helpers/assertions';
import { INVALID_IDS } from '../../../src/data/test-data';

test.describe('Starships — Negative', () => {

  // -------------------------------------------------------------------------
  // TC-033: Non-existent starship ID returns 404
  // -------------------------------------------------------------------------
  test('TC-033 | GET /starships/9999/ returns 404 with "Not found" detail', async ({ starships }) => {
    const response = await starships.getByRawId('9999');

    assertNotFound(response);
    const body = await response.json();
    expect(body.detail).toBe('Not found');
  });

  // -------------------------------------------------------------------------
  // TC-035 – TC-038: Boundary / malformed IDs
  // -------------------------------------------------------------------------
  for (const id of INVALID_IDS) {
    test(`TC-035/036/037/038 | GET /starships/${id}/ is rejected with a 4xx`, async ({ starships }) => {
      const response = await starships.getByRawId(id);

      assertClientError(response);
      expect(response.status()).toBeLessThan(500);
    });
  }

  // -------------------------------------------------------------------------
  // TC-041 – TC-044: Mutation methods return 405
  // -------------------------------------------------------------------------
  test('TC-041 | POST /starships/9/ returns 405', async ({ starships }) => {
    assertMethodNotAllowed(await starships.postToResource());
  });

  test('TC-042 | PUT /starships/9/ returns 405', async ({ starships }) => {
    assertMethodNotAllowed(await starships.putToResource());
  });

  test('TC-043 | DELETE /starships/9/ returns 405', async ({ starships }) => {
    assertMethodNotAllowed(await starships.deleteResource());
  });

  test('TC-044 | PATCH /starships/9/ returns 405', async ({ starships }) => {
    assertMethodNotAllowed(await starships.patchToResource());
  });

});
