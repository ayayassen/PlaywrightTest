import { expect, APIResponse } from '@playwright/test';
import { Schema, validateSchema } from '../schemas/validator';

/**
 * Central assertion helpers.
 *
 * Keeping assertions in one place means that when the API contract changes
 * (e.g. a new required field) only this file — and the relevant schema — need
 * updating, not every individual spec file.
 */

// ---------------------------------------------------------------------------
// Status-code assertions
// ---------------------------------------------------------------------------

export function assertOk(response: APIResponse): void {
  expect(response.status(), `Expected 200 OK, got ${response.status()}`).toBe(200);
}

export function assertNotFound(response: APIResponse): void {
  expect(
    response.status(),
    `Expected 404 Not Found, got ${response.status()}`,
  ).toBe(404);
}

export function assertMethodNotAllowed(response: APIResponse): void {
  expect(
    response.status(),
    `Expected 405 Method Not Allowed, got ${response.status()}`,
  ).toBe(405);
}

/**
 * TC-030 – TC-038 / TC-048–051: Assert that a 4xx code is returned and no 5xx.
 * Accepts both 404 (typical SWAPI behaviour) and 400 (strict validators).
 */
export function assertClientError(response: APIResponse): void {
  const status = response.status();
  expect(
    status >= 400 && status < 500,
    `Expected a 4xx client error, got ${status}`,
  ).toBe(true);
}

// ---------------------------------------------------------------------------
// Schema assertions
// ---------------------------------------------------------------------------

/**
 * Validates body against schema and fails the test with a detailed message
 * listing every violation.  Never throws — Playwright's `expect` handles that.
 */
export function assertSchema(
  body: unknown,
  schema: Schema,
  context = 'Response body',
): void {
  const errors = validateSchema(body as Record<string, unknown>, schema);
  expect(
    errors,
    `${context} schema violations:\n  ${errors.join('\n  ')}`,
  ).toHaveLength(0);
}

// ---------------------------------------------------------------------------
// Datetime assertions — TC-026
// ---------------------------------------------------------------------------

const ISO_8601_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

export function assertIso8601(value: string, field: string): void {
  expect(
    ISO_8601_RE.test(value),
    `"${field}" must be ISO-8601 but got: "${value}"`,
  ).toBe(true);
}

/** TC-026 — edited timestamp must be ≥ created timestamp. */
export function assertEditedAfterCreated(created: string, edited: string): void {
  const c = new Date(created).getTime();
  const e = new Date(edited).getTime();
  expect(
    e >= c,
    `edited (${edited}) must be ≥ created (${created})`,
  ).toBe(true);
}

// ---------------------------------------------------------------------------
// URL assertions — TC-027 / TC-028
// ---------------------------------------------------------------------------

const SWAPI_BASE = 'https://swapi.dev/api/';

export function assertSwapiUrl(value: string, field: string): void {
  expect(
    value.startsWith(SWAPI_BASE),
    `"${field}" must be a SWAPI URL but got: "${value}"`,
  ).toBe(true);
}

/** TC-027 — the self-referencing url field must equal the canonical endpoint URL. */
export function assertSelfUrl(actualUrl: string, expectedUrl: string): void {
  expect(
    actualUrl,
    `"url" field must self-reference the canonical endpoint URL`,
  ).toBe(expectedUrl);
}

// ---------------------------------------------------------------------------
// Pagination assertions — TC-045–052
// ---------------------------------------------------------------------------

export function assertPaginationEnvelope(
  body: { count: number; next: unknown; previous: unknown; results: unknown[] },
): void {
  expect(typeof body.count, '"count" must be a number').toBe('number');
  expect(body.count, '"count" must be positive').toBeGreaterThan(0);
  expect(Array.isArray(body.results), '"results" must be an array').toBe(true);
}

export function assertFirstPage(body: { previous: unknown }): void {
  expect(body.previous, '"previous" must be null on page 1').toBeNull();
}

export function assertLastPage(body: { next: unknown }): void {
  expect(body.next, '"next" must be null on the last page').toBeNull();
}

export function assertHasNextPage(body: { next: unknown }): void {
  expect(body.next, '"next" must be a URL when more pages exist').not.toBeNull();
}

// ---------------------------------------------------------------------------
// Data-integrity assertions
// ---------------------------------------------------------------------------

/** TC-017 — population must be "unknown" or a non-negative integer string. */
export function assertPopulationField(population: string): void {
  const valid = population === 'unknown' || /^\d+$/.test(population);
  expect(
    valid,
    `population must be "unknown" or a numeric string, got: "${population}"`,
  ).toBe(true);
}

/** TC-013 — episode_id values across all films must be unique integers. */
export function assertUniqueEpisodeIds(episodeIds: number[]): void {
  const unique = new Set(episodeIds);
  expect(
    unique.size,
    `episode_id values must be unique, found duplicates in: [${episodeIds}]`,
  ).toBe(episodeIds.length);
}

/** TC-039 / TC-040 — Security: response body must not reflect the raw input. */
export function assertNoReflection(responseText: string, input: string): void {
  // Strip surrounding quotes that JSON encoding introduces.
  const bare = input.replace(/['"<>]/g, '');
  expect(
    responseText.includes(bare),
    `Response must not reflect input "${input}" back verbatim`,
  ).toBe(false);
}
