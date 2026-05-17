/**
 * Films — Negative Tests
 * Covers: TC-031, TC-041-044
 */

import { test } from '../../../src/fixtures/api.fixtures';
import { assertNotFound, assertMethodNotAllowed, assertClientError } from '../../../src/helpers/assertions';
import { INVALID_IDS } from '../../../src/data/test-data';
import { expect } from '../../../src/fixtures/api.fixtures';

test.describe('Films — Negative', () => {

  // TC-031
  test('TC-031 | GET /films/9999/ returns 404 with "Not found" detail', async ({ filmsPage }) => {
    const response = await filmsPage.getByRawId('9999');
    assertNotFound(response);
    const body = await response.json();
    expect(body.detail).toBe('Not found');
  });

  for (const id of INVALID_IDS) {
    test(`TC-035/036/037/038 | GET /films/${id}/ is rejected with a 4xx`, async ({ filmsPage }) => {
      const response = await filmsPage.getByRawId(id);
      assertClientError(response);
      expect(response.status()).toBeLessThan(500);
    });
  }

  test('TC-041 | POST /films/1/ returns 405', async ({ filmsPage }) => { assertMethodNotAllowed(await filmsPage.submitPost()); });
  test('TC-042 | PUT /films/1/ returns 405',  async ({ filmsPage }) => { assertMethodNotAllowed(await filmsPage.submitPut()); });
  test('TC-043 | DELETE /films/1/ returns 405', async ({ filmsPage }) => { assertMethodNotAllowed(await filmsPage.submitDelete()); });
  test('TC-044 | PATCH /films/1/ returns 405', async ({ filmsPage }) => { assertMethodNotAllowed(await filmsPage.submitPatch()); });

});
