import { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * Thin wrapper around Playwright's APIRequestContext that:
 *  - Centralises the base URL so endpoint clients never repeat it.
 *  - Provides typed `get` / `getRaw` helpers that parse JSON once.
 *  - Exposes raw method helpers (post/put/patch/delete) for negative
 *    "read-only endpoint rejects mutation" tests (TC-041 – TC-044).
 */
export class BaseApiClient {
  protected readonly ctx: APIRequestContext;
  protected readonly base: string;

  constructor(ctx: APIRequestContext, base = 'https://swapi.dev/api') {
    this.ctx = ctx;
    this.base = base;
  }

  // -------------------------------------------------------------------------
  // Typed GET — returns { response, body } tuple so callers can assert
  // both the status code and the parsed body in one call.
  // -------------------------------------------------------------------------
  protected async get<T>(
    path: string,
    params?: Record<string, string>,
  ): Promise<{ response: APIResponse; body: T }> {
    const url = this.buildUrl(path, params);
    const response = await this.ctx.get(url);
    const body = (await response.json()) as T;
    return { response, body };
  }

  // Raw GET — useful when the caller only needs the status (e.g. 404 checks).
  protected async getRaw(
    path: string,
    params?: Record<string, string>,
  ): Promise<APIResponse> {
    return this.ctx.get(this.buildUrl(path, params));
  }

  // -------------------------------------------------------------------------
  // Mutation methods — always return raw APIResponse because SWAPI rejects
  // them (405) and there is no JSON body to parse.
  // -------------------------------------------------------------------------
  async post(path: string, data?: unknown): Promise<APIResponse> {
    return this.ctx.post(`${this.base}${path}`, { data });
  }

  async put(path: string, data?: unknown): Promise<APIResponse> {
    return this.ctx.put(`${this.base}${path}`, { data });
  }

  async patch(path: string, data?: unknown): Promise<APIResponse> {
    return this.ctx.patch(`${this.base}${path}`, { data });
  }

  async delete(path: string): Promise<APIResponse> {
    return this.ctx.delete(`${this.base}${path}`);
  }

  // -------------------------------------------------------------------------
  // Resolve an arbitrary URL returned inside a response body (e.g. homeworld,
  // film links). Used by integration / relationship tests.
  // -------------------------------------------------------------------------
  async resolveUrl<T>(url: string): Promise<{ response: APIResponse; body: T }> {
    const response = await this.ctx.get(url);
    const body = (await response.json()) as T;
    return { response, body };
  }

  // -------------------------------------------------------------------------
  private buildUrl(path: string, params?: Record<string, string>): string {
    const url = new URL(`${this.base}${path}`);
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        url.searchParams.set(k, v);
      }
    }
    return url.toString();
  }
}
