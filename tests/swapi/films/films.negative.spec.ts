/**
 * Films — Negative Tests
 *
 * Covers: TC-031, TC-041 (films variant), TC-042, TC-043, TC-044
 *
 * Validates that the films endpoint rejects non-existent IDs and all
 * mutation methods, consistent with the read-only API contract.
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import {
  assertNotFound,
  assertMethodNotAllowed,
  assertClientError,
} from '../../../src/helpers/assertions';
import { INVALID_IDS } from '../../../src/data/test-data';

test.describe('Films — Negative', () => {

  // -------------------------------------------------------------------------
  // TC-031: Non-existent film ID returns 404
  // -------------------------------------------------------------------------
  test('TC-031 | GET /films/9999/ returns 404 with "Not found" detail', async ({ films }) => {
    const response = await films.getByRawId('9999');

    assertNotFound(response);
    const body = await response.json();
    expect(body.detail).toBe('Not found');
  });

  // -------------------------------------------------------------------------
  // TC-035 – TC-038: Boundary / malformed IDs
  // -------------------------------------------------------------------------
  for (const id of INVALID_IDS) {
    test(`TC-035/036/037/038 | GET /films/${id}/ is rejected with a 4xx`, async ({ films }) => {
      const response = await films.getByRawId(id);

      assertClientError(response);
      expect(response.status()).toBeLessThan(500);
    });
  }

  // -------------------------------------------------------------------------
  // TC-041 – TC-044: Mutation methods return 405
  // -------------------------------------------------------------------------
  test('TC-041 | POST /films/1/ returns 405', async ({ films }) => {
    assertMethodNotAllowed(await films.postToResource());
  });

  test('TC-042 | PUT /films/1/ returns 405', async ({ films }) => {
    assertMethodNotAllowed(await films.putToResource());
  });

  test('TC-043 | DELETE /films/1/ returns 405', async ({ films }) => {
    assertMethodNotAllowed(await films.deleteResource());
  });

  test('TC-044 | PATCH /films/1/ returns 405', async ({ films }) => {
    assertMethodNotAllowed(await films.patchToResource());
  });

});
