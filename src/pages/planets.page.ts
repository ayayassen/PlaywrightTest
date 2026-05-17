import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from '../api/base.client';
import { Planet } from '../types/planets.types';
import { PaginatedResponse } from '../types/common.types';

/**
 * PlanetsPage — Page Object for the /api/planets/ endpoint.
 */
export class PlanetsPage extends BaseApiClient {
  constructor(ctx: APIRequestContext) {
    super(ctx);
  }

  /** TC-015 / TC-016 */
  async list(params?: {
    page?: number;
    search?: string;
  }): Promise<{ response: APIResponse; body: PaginatedResponse<Planet> }> {
    const query: Record<string, string> = {};
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.search !== undefined) query['search'] = params.search;
    return this.get<PaginatedResponse<Planet>>('/planets/', query);
  }

  /** TC-014 */
  async getById(id: number): Promise<{ response: APIResponse; body: Planet }> {
    return this.get<Planet>(`/planets/${id}/`);
  }

  /** TC-032 */
  async getByRawId(id: string): Promise<APIResponse> {
    return this.getRaw(`/planets/${id}/`);
  }

  // ---- mutation stubs for TC-041 – TC-044 ----------------------------------
  async submitPost(data?: unknown): Promise<APIResponse>   { return this.post('/planets/1/', data); }
  async submitPut(data?: unknown): Promise<APIResponse>    { return this.put('/planets/1/', data); }
  async submitPatch(data?: unknown): Promise<APIResponse>  { return this.patch('/planets/1/', data); }
  async submitDelete(): Promise<APIResponse>               { return this.delete('/planets/1/'); }
}
