/**
 * People — Negative Tests
 *
 * Covers: TC-030, TC-035, TC-036, TC-037, TC-038, TC-041, TC-042, TC-043, TC-044
 *
 * Verifies that malformed inputs, out-of-range IDs, and forbidden HTTP methods
 * are all rejected gracefully — never a 5xx and never unexpected data.
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import {
  assertNotFound,
  assertMethodNotAllowed,
  assertClientError,
} from '../../../src/helpers/assertions';
import { INVALID_IDS } from '../../../src/data/test-data';

test.describe('People — Negative', () => {

  // -------------------------------------------------------------------------
  // TC-030: Non-existent resource returns 404, not 500
  // -------------------------------------------------------------------------
  test('TC-030 | GET /people/999999/ returns 404 with "Not found" detail', async ({ people }) => {
    const response = await people.getByRawId('999999');

    assertNotFound(response);
    const body = await response.json();
    expect(body.detail).toBe('Not found');
  });

  // -------------------------------------------------------------------------
  // TC-035 – TC-038: Boundary and malformed IDs
  // -------------------------------------------------------------------------
  for (const id of INVALID_IDS) {
    test(`TC-035/036/037/038 | GET /people/${id}/ is rejected with a 4xx`, async ({ people }) => {
      const response = await people.getByRawId(id);
      assertClientError(response);

      // Must never be a 5xx (server panic)
      expect(response.status()).toBeLessThan(500);
    });
  }

  // -------------------------------------------------------------------------
  // TC-041: POST to read-only people endpoint returns 405
  // -------------------------------------------------------------------------
  test('TC-041 | POST /people/1/ returns 405 Method Not Allowed', async ({ people }) => {
    const response = await people.postToResource({ name: 'Test' });
    assertMethodNotAllowed(response);
  });

  // -------------------------------------------------------------------------
  // TC-042: PUT to read-only people endpoint returns 405
  // -------------------------------------------------------------------------
  test('TC-042 | PUT /people/1/ returns 405 Method Not Allowed', async ({ people }) => {
    const response = await people.putToResource({ name: 'Test' });
    assertMethodNotAllowed(response);
  });

  // -------------------------------------------------------------------------
  // TC-043: DELETE to read-only people endpoint returns 405
  // -------------------------------------------------------------------------
  test('TC-043 | DELETE /people/1/ returns 405 Method Not Allowed', async ({ people }) => {
    const response = await people.deleteResource();
    assertMethodNotAllowed(response);
  });

  // -------------------------------------------------------------------------
  // TC-044: PATCH to read-only people endpoint returns 405
  // -------------------------------------------------------------------------
  test('TC-044 | PATCH /people/1/ returns 405 Method Not Allowed', async ({ people }) => {
    const response = await people.patchToResource({ name: 'Test' });
    assertMethodNotAllowed(response);
  });

});
