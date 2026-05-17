import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from './base.client';
import { Starship } from '../types/starships.types';
import { PaginatedResponse } from '../types/common.types';

export class StarshipsClient extends BaseApiClient {
  constructor(ctx: APIRequestContext) {
    super(ctx);
  }

  /** TC-019 / TC-020 — List all starships, optionally filtered by search term. */
  async list(params?: {
    page?: number;
    search?: string;
  }): Promise<{ response: APIResponse; body: PaginatedResponse<Starship> }> {
    const query: Record<string, string> = {};
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.search !== undefined) query['search'] = params.search;
    return this.get<PaginatedResponse<Starship>>('/starships/', query);
  }

  /** TC-018 — Fetch a single starship by numeric ID. */
  async getById(id: number): Promise<{ response: APIResponse; body: Starship }> {
    return this.get<Starship>(`/starships/${id}/`);
  }

  /** TC-033 — Negative: raw string ID for boundary / malformed inputs. */
  async getByRawId(id: string): Promise<APIResponse> {
    return this.getRaw(`/starships/${id}/`);
  }

  // Mutation stubs — TC-041 – TC-044
  async postToResource(data?: unknown): Promise<APIResponse> {
    return this.post('/starships/9/', data);
  }
  async putToResource(data?: unknown): Promise<APIResponse> {
    return this.put('/starships/9/', data);
  }
  async patchToResource(data?: unknown): Promise<APIResponse> {
    return this.patch('/starships/9/', data);
  }
  async deleteResource(): Promise<APIResponse> {
    return this.delete('/starships/9/');
  }
}
