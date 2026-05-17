import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from './base.client';
import { Film } from '../types/films.types';
import { PaginatedResponse } from '../types/common.types';

export class FilmsClient extends BaseApiClient {
  constructor(ctx: APIRequestContext) {
    super(ctx);
  }

  /** TC-011 / TC-012 — List all films (no pagination — SWAPI returns all 6 at once). */
  async list(params?: {
    search?: string;
  }): Promise<{ response: APIResponse; body: PaginatedResponse<Film> }> {
    const query: Record<string, string> = {};
    if (params?.search !== undefined) query['search'] = params.search;
    return this.get<PaginatedResponse<Film>>('/films/', query);
  }

  /** TC-010 — Fetch a single film by numeric ID. */
  async getById(id: number): Promise<{ response: APIResponse; body: Film }> {
    return this.get<Film>(`/films/${id}/`);
  }

  /** TC-031 — Negative: fetch by raw string id for out-of-range / malformed inputs. */
  async getByRawId(id: string): Promise<APIResponse> {
    return this.getRaw(`/films/${id}/`);
  }

  // Mutation stubs — TC-041 – TC-044
  async postToResource(data?: unknown): Promise<APIResponse> {
    return this.post('/films/1/', data);
  }
  async putToResource(data?: unknown): Promise<APIResponse> {
    return this.put('/films/1/', data);
  }
  async patchToResource(data?: unknown): Promise<APIResponse> {
    return this.patch('/films/1/', data);
  }
  async deleteResource(): Promise<APIResponse> {
    return this.delete('/films/1/');
  }
}
