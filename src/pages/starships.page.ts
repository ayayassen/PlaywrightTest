import { APIRequestContext, APIResponse } from '@playwright/test';
import { Starship, PaginatedResponse } from '../types';

const BASE = 'https://swapi.dev/api';

export class StarshipsPage {
  constructor(private readonly ctx: APIRequestContext) {}

  async list(params?: {
    page?: number;
    search?: string;
  }): Promise<{ response: APIResponse; body: PaginatedResponse<Starship> }> {
    const query: Record<string, string> = {};
    if (params?.page !== undefined) query['page'] = String(params.page);
    if (params?.search !== undefined) query['search'] = params.search;
    return this.get<PaginatedResponse<Starship>>('/starships/', query);
  }

  async getById(id: number): Promise<{ response: APIResponse; body: Starship }> {
    return this.get<Starship>(`/starships/${id}/`);
  }

  async getByRawId(id: string): Promise<APIResponse> {
    return this.ctx.get(this.buildUrl(`/starships/${id}/`));
  }

  async resolveUrl<T>(url: string): Promise<{ response: APIResponse; body: T }> {
    const response = await this.ctx.get(url);
    const body = (await response.json()) as T;
    return { response, body };
  }

  async submitPost(data?: unknown): Promise<APIResponse>   { return this.ctx.post(`${BASE}/starships/9/`, { data }); }
  async submitPut(data?: unknown): Promise<APIResponse>    { return this.ctx.put(`${BASE}/starships/9/`, { data }); }
  async submitPatch(data?: unknown): Promise<APIResponse>  { return this.ctx.patch(`${BASE}/starships/9/`, { data }); }
  async submitDelete(): Promise<APIResponse>               { return this.ctx.delete(`${BASE}/starships/9/`); }

  private async get<T>(
    path: string,
    params?: Record<string, string>,
  ): Promise<{ response: APIResponse; body: T }> {
    const response = await this.ctx.get(this.buildUrl(path, params));
    const body = (await response.json()) as T;
    return { response, body };
  }

  private buildUrl(path: string, params?: Record<string, string>): string {
    const url = new URL(`${BASE}${path}`);
    if (params) for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    return url.toString();
  }
}
