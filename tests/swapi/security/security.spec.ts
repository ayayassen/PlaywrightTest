/**
 * Security & Protocol Tests
 * Covers: TC-001/002, TC-034, TC-039/040, TC-064, TC-065
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertOk, assertClientError, assertNotFound } from '../../../src/helpers/assertions';
import { SECURITY_PAYLOADS } from '../../../src/data/test-data';

test.describe('Security & Protocol', () => {

  // TC-003 — defect: swapi.dev TLS certificate is expired.
  test('TC-003 | TLS certificate is valid', async ({ playwright }) => {
    const ctx = await playwright.request.newContext({ ignoreHTTPSErrors: false });
    try {
      const response = await ctx.get('https://swapi.dev/api/');
      expect(response.ok()).toBe(true);
    } finally {
      await ctx.dispose();
    }
  });


  for (const payload of SECURITY_PAYLOADS) {
    test(`TC-039/040 | Malicious search payload is handled safely: "${payload.slice(0, 30)}"`, async ({ request }) => {
      const response = await request.get('https://swapi.dev/api/people/', { params: { search: payload } });
      expect(response.status(), 'Must not produce a 5xx').toBeLessThan(500);
      if (response.status() === 200) {
        const body = await response.json();
        expect(body).toHaveProperty('results');
        const contentType = response.headers()['content-type'] ?? '';
        expect(contentType.includes('application/json'), `Content-Type must be application/json, got: "${contentType}"`).toBe(true);
      }
    });
  }

  // TC-034
  test('TC-034 | GET /api/jedi/ returns 404, not 500', async ({ request }) => {
    assertNotFound(await request.get('https://swapi.dev/api/jedi/'));
  });

  test('TC-034 | GET /api/sith/1/ returns 4xx, not 5xx', async ({ request }) => {
    const response = await request.get('https://swapi.dev/api/sith/1/');
    assertClientError(response);
    expect(response.status()).toBeLessThan(500);
  });

  // TC-001/002
  test('TC-001/002 | GET /api/ returns 200 with all resource endpoint keys', async ({ request }) => {
    const response = await request.get('https://swapi.dev/api/');
    assertOk(response);
    const contentType = response.headers()['content-type'] ?? '';
    expect(contentType).toContain('application/json');
    const body = await response.json();
    for (const key of ['people', 'films', 'starships', 'vehicles', 'species', 'planets']) {
      expect(body, `Root API must expose the "${key}" endpoint`).toHaveProperty(key);
      expect(typeof body[key]).toBe('string');
    }
  });

  // TC-064
  test('TC-064 | CORS header is present for browser-based clients', async ({ request }) => {
    const response = await request.get('https://swapi.dev/api/people/1/', { headers: { Origin: 'https://example.com' } });
    assertOk(response);
    const cors = response.headers()['access-control-allow-origin'];
    expect(cors, 'access-control-allow-origin header must be present').toBeDefined();
  });

  // TC-066 — defect: unsupported ?format= returns 404 instead of 400/406.
  test('TC-066 | Unsupported ?format= returns 400/406, not 404', async ({ request }) => {
    const response = await request.get('https://swapi.dev/api/people/1/?format=xml');
    // The resource exists — 404 is wrong; expect 400 or 406
    const status = response.status();
    expect([400, 406], 'Unsupported format should be 400 or 406, not 404').toContain(status);
  });

  // TC-067 — defect: ?format=api exposes the Django browsable HTML UI.
  // A public JSON API must not serve HTML from data endpoints — it leaks
  // the framework identity and opens CSRF / HTML-injection surface.
  // Expected: 406 Not Acceptable (or at minimum application/json).
  test('TC-067 | ?format=api must not return HTML (browsable API must be disabled)', async ({ request }) => {
    // Override Accept so the server does not 406 early — this exposes the real
    // bug: DRF's browsable HTML renderer is enabled in production.
    const response = await request.get('https://swapi.dev/api/people/1/?format=api', {
      headers: { Accept: '*/*' },
    });
    const contentType = response.headers()['content-type'] ?? '';
    expect(contentType, '?format=api must not return text/html').not.toContain('text/html');
  });

  // TC-065
  test('TC-065 | URL with and without trailing slash both produce non-404 responses', async ({ request }) => {
    const [withSlash, withoutSlash] = await Promise.all([
      request.get('https://swapi.dev/api/people/1/'),
      request.get('https://swapi.dev/api/people/1', { maxRedirects: 5 }),
    ]);
    expect(withSlash.status()).not.toBe(404);
    expect(withoutSlash.status()).not.toBe(404);
  });

});
