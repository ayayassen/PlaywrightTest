import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from '../api/base.client';
import { Film } from '../types/films.types';
import { PaginatedResponse } from '../types/common.types';

/**
 * FilmsPage — Page Object for the /api/films/ endpoint.
 *
 * Films are unique: the list endpoint returns all 6 records on one page
 * (no pagination), so list() accepts no `page` parameter.
 */
export class FilmsPage extends BaseApiClient {
  constructor(ctx: APIRequestContext) {
    super(ctx);
  }

  /** TC-011 / TC-012 */
  async list(params?: {
    search?: string;
  }): Promise<{ response: APIResponse; body: PaginatedResponse<Film> }> {
    const query: Record<string, string> = {};
    if (params?.search !== undefined) query['search'] = params.search;
    return this.get<PaginatedResponse<Film>>('/films/', query);
  }

  /** TC-010 */
  async getById(id: number): Promise<{ response: APIResponse; body: Film }> {
    return this.get<Film>(`/films/${id}/`);
  }

  /** TC-031 */
  async getByRawId(id: string): Promise<APIResponse> {
    return this.getRaw(`/films/${id}/`);
  }

  // ---- mutation stubs for TC-041 – TC-044 ----------------------------------
  async submitPost(data?: unknown): Promise<APIResponse>   { return this.post('/films/1/', data); }
  async submitPut(data?: unknown): Promise<APIResponse>    { return this.put('/films/1/', data); }
  async submitPatch(data?: unknown): Promise<APIResponse>  { return this.patch('/films/1/', data); }
  async submitDelete(): Promise<APIResponse>               { return this.delete('/films/1/'); }
}
