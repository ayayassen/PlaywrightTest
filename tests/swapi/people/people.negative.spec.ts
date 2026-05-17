/**
 * People — Negative Tests
 * Covers: TC-030, TC-035-038, TC-041-044
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertNotFound, assertMethodNotAllowed, assertClientError } from '../../../src/helpers/assertions';
import { INVALID_IDS } from '../../../src/data/test-data';

test.describe('People — Negative', () => {

  // TC-030
  test('TC-030 | GET /people/999999/ returns 404 with "Not found" detail', async ({ peoplePage }) => {
    const response = await peoplePage.getByRawId('999999');
    assertNotFound(response);
    const body = await response.json();
    expect(body.detail).toBe('Not found');
  });

  for (const id of INVALID_IDS) {
    test(`TC-035/036/037/038 | GET /people/${id}/ is rejected with a 4xx`, async ({ peoplePage }) => {
      const response = await peoplePage.getByRawId(id);
      assertClientError(response);
      expect(response.status()).toBeLessThan(500);
    });
  }

  // TC-041
  test('TC-041 | POST /people/1/ returns 405 Method Not Allowed', async ({ peoplePage }) => {
    assertMethodNotAllowed(await peoplePage.submitPost({ name: 'Test' }));
  });

  // TC-042
  test('TC-042 | PUT /people/1/ returns 405 Method Not Allowed', async ({ peoplePage }) => {
    assertMethodNotAllowed(await peoplePage.submitPut({ name: 'Test' }));
  });

  // TC-043
  test('TC-043 | DELETE /people/1/ returns 405 Method Not Allowed', async ({ peoplePage }) => {
    assertMethodNotAllowed(await peoplePage.submitDelete());
  });

  // TC-044
  test('TC-044 | PATCH /people/1/ returns 405 Method Not Allowed', async ({ peoplePage }) => {
    assertMethodNotAllowed(await peoplePage.submitPatch({ name: 'Test' }));
  });

});
