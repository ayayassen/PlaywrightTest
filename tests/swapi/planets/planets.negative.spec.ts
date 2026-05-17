/**
 * Planets — Negative Tests
 * Covers: TC-032, TC-041-044
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertNotFound, assertMethodNotAllowed, assertClientError } from '../../../src/helpers/assertions';
import { INVALID_IDS } from '../../../src/data/test-data';

test.describe('Planets — Negative', () => {

  // TC-032
  test('TC-032 | GET /planets/9999/ returns 404 with "Not found" detail', async ({ planetsPage }) => {
    const response = await planetsPage.getByRawId('9999');
    assertNotFound(response);
    const body = await response.json();
    expect(body.detail).toBe('Not found');
  });

  for (const id of INVALID_IDS) {
    test(`TC-035/036/037/038 | GET /planets/${id}/ is rejected with a 4xx`, async ({ planetsPage }) => {
      const response = await planetsPage.getByRawId(id);
      assertClientError(response);
      expect(response.status()).toBeLessThan(500);
    });
  }

  test('TC-041 | POST /planets/1/ returns 405', async ({ planetsPage }) => { assertMethodNotAllowed(await planetsPage.submitPost()); });
  test('TC-042 | PUT /planets/1/ returns 405',  async ({ planetsPage }) => { assertMethodNotAllowed(await planetsPage.submitPut()); });
  test('TC-043 | DELETE /planets/1/ returns 405', async ({ planetsPage }) => { assertMethodNotAllowed(await planetsPage.submitDelete()); });
  test('TC-044 | PATCH /planets/1/ returns 405', async ({ planetsPage }) => { assertMethodNotAllowed(await planetsPage.submitPatch()); });

});
