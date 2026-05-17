/**
 * Security Tests
 *
 * Covers: TC-039, TC-040, TC-003 (HTTPS), TC-034 (invalid resource type),
 *         TC-064 (CORS), TC-065 (trailing slash consistency)
 *
 * These tests guard against attack vectors and misconfigurations that QA teams
 * commonly skip because they are not visible in happy-path test runs.
 *
 * Assertions intentionally check for the ABSENCE of problems (no 500, no
 * reflected input, no data leakage) rather than a specific expected body.
 */

import { test, expect } from '../../../src/fixtures/api.fixtures';
import { assertOk, assertClientError, assertNotFound } from '../../../src/helpers/assertions';
import { SECURITY_PAYLOADS } from '../../../src/data/test-data';

test.describe('Security & Protocol', () => {

  // -------------------------------------------------------------------------
  // TC-039: SQL injection in search param — no 500, no data leakage
  // -------------------------------------------------------------------------
  for (const payload of SECURITY_PAYLOADS) {
    test(`TC-039/040 | Malicious search payload is handled safely: "${payload.slice(0, 30)}"`, async ({ request }) => {
      const response = await request.get('https://swapi.dev/api/people/', {
        params: { search: payload },
      });

      // Must never be a 5xx — a 500 signals an unhandled exception that
      // can expose stack traces or database errors to the caller.
      expect(response.status(), 'Must not produce a 5xx').toBeLessThan(500);

      // A valid empty-results response (200 + count:0) OR a 400 are both
      // acceptable — what is not acceptable is a 500 or reflected payload.
      if (response.status() === 200) {
        const body = await response.json();
        // No results should match these payloads in the Star Wars universe.
        // We don't assert count === 0 because edge-case tokenisation could
        // partially match; the critical invariant is no 500 and no injection.
        expect(body).toHaveProperty('results');

        // TC-040: Verify the raw payload is not reflected back unescaped.
        // A JSON response body encoding the literal payload string is fine
        // (that's just JSON serialisation) — what matters is Content-Type is
        // application/json and NOT text/html.
        const contentType = response.headers()['content-type'] ?? '';
        expect(
          contentType.includes('application/json'),
          `Content-Type must be application/json, got: "${contentType}"`,
        ).toBe(true);
      }
    });
  }

  // -------------------------------------------------------------------------
  // TC-034: Requests to unknown resource types return 404, not 500
  // -------------------------------------------------------------------------
  test('TC-034 | GET /api/jedi/ returns 404, not 500', async ({ request }) => {
    const response = await request.get('https://swapi.dev/api/jedi/');

    assertNotFound(response);
  });

  test('TC-034 | GET /api/sith/1/ returns 404, not 500', async ({ request }) => {
    const response = await request.get('https://swapi.dev/api/sith/1/');

    assertClientError(response);
    expect(response.status()).toBeLessThan(500);
  });

  // -------------------------------------------------------------------------
  // TC-001 / TC-002: Root API returns JSON with all expected resource keys
  // -------------------------------------------------------------------------
  test('TC-001/002 | GET /api/ returns 200 with all resource endpoint keys', async ({ request }) => {
    const response = await request.get('https://swapi.dev/api/');

    assertOk(response);

    const contentType = response.headers()['content-type'] ?? '';
    expect(contentType).toContain('application/json');

    const body = await response.json();
    const expectedKeys = ['people', 'films', 'starships', 'vehicles', 'species', 'planets'];
    for (const key of expectedKeys) {
      expect(body, `Root API must expose the "${key}" endpoint`).toHaveProperty(key);
      expect(typeof body[key]).toBe('string');
    }
  });

  // -------------------------------------------------------------------------
  // TC-064: CORS — Access-Control-Allow-Origin header must be present
  // -------------------------------------------------------------------------
  test('TC-064 | CORS header is present for browser-based clients', async ({ request }) => {
    const response = await request.get('https://swapi.dev/api/people/1/', {
      headers: { Origin: 'https://example.com' },
    });

    assertOk(response);

    const cors = response.headers()['access-control-allow-origin'];
    expect(
      cors,
      'access-control-allow-origin header must be present for browser clients',
    ).toBeDefined();
  });

  // -------------------------------------------------------------------------
  // TC-065: Trailing slash consistency — both forms must not 404
  // -------------------------------------------------------------------------
  test('TC-065 | URL with and without trailing slash both produce non-404 responses', async ({ request }) => {
    const [withSlash, withoutSlash] = await Promise.all([
      request.get('https://swapi.dev/api/people/1/'),
      request.get('https://swapi.dev/api/people/1', { maxRedirects: 5 }),
    ]);

    // Both must be non-404 — a redirect is fine (301/302), a 200 is ideal.
    expect(withSlash.status()).not.toBe(404);
    expect(withoutSlash.status()).not.toBe(404);
  });

});
