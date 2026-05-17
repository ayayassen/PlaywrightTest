import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from './base.client';
import { Planet } from '../types/planets.types';
import { PaginatedResponse } from '../types/common.types';

export class PlanetsClient extends BaseApiClient {
  constructor(ctx: APIRequestContext) {
    super(ctx);
  }

  /** TC-015 / TC-016 — List all planets, optionally filtered by search term. */
  async list(params?: {
    page?: number;
    search?: string;
  }): Promise<{ response: APIResponse; body: PaginatedResponse<Planet> }> {
    const query: Record<string, string> = {};
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.search !== undefined) query['search'] = params.search;
    return this.get<PaginatedResponse<Planet>>('/planets/', query);
  }

  /** TC-014 — Fetch a single planet by numeric ID. */
  async getById(id: number): Promise<{ response: APIResponse; body: Planet }> {
    return this.get<Planet>(`/planets/${id}/`);
  }

  /** TC-032 — Negative: raw string ID for boundary / malformed inputs. */
  async getByRawId(id: string): Promise<APIResponse> {
    return this.getRaw(`/planets/${id}/`);
  }

  // Mutation stubs — TC-041 – TC-044
  async postToResource(data?: unknown): Promise<APIResponse> {
    return this.post('/planets/1/', data);
  }
  async putToResource(data?: unknown): Promise<APIResponse> {
    return this.put('/planets/1/', data);
  }
  async patchToResource(data?: unknown): Promise<APIResponse> {
    return this.patch('/planets/1/', data);
  }
  async deleteResource(): Promise<APIResponse> {
    return this.delete('/planets/1/');
  }
}
