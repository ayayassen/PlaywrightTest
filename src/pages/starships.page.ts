import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from '../api/base.client';
import { Starship } from '../types/starships.types';
import { PaginatedResponse } from '../types/common.types';

/**
 * StarshipsPage — Page Object for the /api/starships/ endpoint.
 */
export class StarshipsPage extends BaseApiClient {
  constructor(ctx: APIRequestContext) {
    super(ctx);
  }

  /** TC-019 / TC-020 */
  async list(params?: {
    page?: number;
    search?: string;
  }): Promise<{ response: APIResponse; body: PaginatedResponse<Starship> }> {
    const query: Record<string, string> = {};
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.search !== undefined) query['search'] = params.search;
    return this.get<PaginatedResponse<Starship>>('/starships/', query);
  }

  /** TC-018 */
  async getById(id: number): Promise<{ response: APIResponse; body: Starship }> {
    return this.get<Starship>(`/starships/${id}/`);
  }

  /** TC-033 */
  async getByRawId(id: string): Promise<APIResponse> {
    return this.getRaw(`/starships/${id}/`);
  }

  // ---- mutation stubs for TC-041 – TC-044 ----------------------------------
  async submitPost(data?: unknown): Promise<APIResponse>   { return this.post('/starships/9/', data); }
  async submitPut(data?: unknown): Promise<APIResponse>    { return this.put('/starships/9/', data); }
  async submitPatch(data?: unknown): Promise<APIResponse>  { return this.patch('/starships/9/', data); }
  async submitDelete(): Promise<APIResponse>               { return this.delete('/starships/9/'); }
}
