/**
 * Planets — Negative Tests
 *
 * Covers: TC-032, TC-041–TC-044 (planets variant)
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import {
  assertNotFound,
  assertMethodNotAllowed,
  assertClientError,
} from '../../../src/helpers/assertions';
import { INVALID_IDS } from '../../../src/data/test-data';

test.describe('Planets — Negative', () => {

  // -------------------------------------------------------------------------
  // TC-032: Non-existent planet ID returns 404
  // -------------------------------------------------------------------------
  test('TC-032 | GET /planets/9999/ returns 404 with "Not found" detail', async ({ planets }) => {
    const response = await planets.getByRawId('9999');

    assertNotFound(response);
    const body = await response.json();
    expect(body.detail).toBe('Not found');
  });

  // -------------------------------------------------------------------------
  // TC-035 – TC-038: Boundary / malformed IDs
  // -------------------------------------------------------------------------
  for (const id of INVALID_IDS) {
    test(`TC-035/036/037/038 | GET /planets/${id}/ is rejected with a 4xx`, async ({ planets }) => {
      const response = await planets.getByRawId(id);

      assertClientError(response);
      expect(response.status()).toBeLessThan(500);
    });
  }

  // -------------------------------------------------------------------------
  // TC-041 – TC-044: Mutation methods return 405
  // -------------------------------------------------------------------------
  test('TC-041 | POST /planets/1/ returns 405', async ({ planets }) => {
    assertMethodNotAllowed(await planets.postToResource());
  });

  test('TC-042 | PUT /planets/1/ returns 405', async ({ planets }) => {
    assertMethodNotAllowed(await planets.putToResource());
  });

  test('TC-043 | DELETE /planets/1/ returns 405', async ({ planets }) => {
    assertMethodNotAllowed(await planets.deleteResource());
  });

  test('TC-044 | PATCH /planets/1/ returns 405', async ({ planets }) => {
    assertMethodNotAllowed(await planets.patchToResource());
  });

});
