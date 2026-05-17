import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from './base.client';
import { Person } from '../types/people.types';
import { PaginatedResponse } from '../types/common.types';

export class PeopleClient extends BaseApiClient {
  constructor(ctx: APIRequestContext) {
    super(ctx);
  }

  /** TC-005 / TC-007 / TC-008 / TC-009 — List all people, optionally paginated or searched. */
  async list(params?: {
    page?: number;
    search?: string;
  }): Promise<{ response: APIResponse; body: PaginatedResponse<Person> }> {
    const query: Record<string, string> = {};
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.search !== undefined) query['search'] = params.search;
    return this.get<PaginatedResponse<Person>>('/people/', query);
  }

  /** TC-004 — Fetch a single person by numeric ID. */
  async getById(id: number): Promise<{ response: APIResponse; body: Person }> {
    return this.get<Person>(`/people/${id}/`);
  }

  /**
   * TC-030 / TC-035–038 — Fetch a person using a raw string ID so negative
   * test inputs (e.g. "abc", "-1", "0") are passed through verbatim.
   */
  async getByRawId(id: string): Promise<APIResponse> {
    return this.getRaw(`/people/${id}/`);
  }

  // Mutation stubs — delegates to BaseApiClient for 405 negative tests.
  // TC-041: POST  TC-042: PUT  TC-043: DELETE  TC-044: PATCH
  async postToResource(data?: unknown): Promise<APIResponse> {
    return this.post('/people/1/', data);
  }
  async putToResource(data?: unknown): Promise<APIResponse> {
    return this.put('/people/1/', data);
  }
  async patchToResource(data?: unknown): Promise<APIResponse> {
    return this.patch('/people/1/', data);
  }
  async deleteResource(): Promise<APIResponse> {
    return this.delete('/people/1/');
  }
}
