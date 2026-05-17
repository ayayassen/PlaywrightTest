import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from '../api/base.client';
import { Person } from '../types/people.types';
import { PaginatedResponse } from '../types/common.types';

/**
 * PeoplePage — Page Object for the /api/people/ endpoint.
 *
 * Encapsulates every interaction with the People resource so test files
 * never construct URLs, parse query strings, or deal with HTTP mechanics.
 * Tests read like a spec; this class reads like an implementation.
 */
export class PeoplePage extends BaseApiClient {
  constructor(ctx: APIRequestContext) {
    super(ctx);
  }

  /** TC-005 / TC-007 / TC-008 / TC-009 */
  async list(params?: {
    page?: number;
    search?: string;
  }): Promise<{ response: APIResponse; body: PaginatedResponse<Person> }> {
    const query: Record<string, string> = {};
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.search !== undefined) query['search'] = params.search;
    return this.get<PaginatedResponse<Person>>('/people/', query);
  }

  /** TC-004 — fetch one person by their numeric resource ID */
  async getById(id: number): Promise<{ response: APIResponse; body: Person }> {
    return this.get<Person>(`/people/${id}/`);
  }

  /**
   * TC-030 / TC-035–038 — accepts a raw string so negative-test inputs
   * ("abc", "-1", "0") are passed through verbatim without coercion.
   */
  async getByRawId(id: string): Promise<APIResponse> {
    return this.getRaw(`/people/${id}/`);
  }

  // ---- mutation stubs for TC-041 – TC-044 (read-only enforcement) ----------
  async submitPost(data?: unknown): Promise<APIResponse>   { return this.post('/people/1/', data); }
  async submitPut(data?: unknown): Promise<APIResponse>    { return this.put('/people/1/', data); }
  async submitPatch(data?: unknown): Promise<APIResponse>  { return this.patch('/people/1/', data); }
  async submitDelete(): Promise<APIResponse>               { return this.delete('/people/1/'); }
}
